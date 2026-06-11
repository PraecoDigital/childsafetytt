import { v } from "convex/values";
import { internalAction, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { FEEDS } from "../src/lib/feeds";
import { isAutomatedPipelineEnabled, PIPELINE_DISABLED_MESSAGE } from "./pipelineConfig";

const USER_AGENT =
  "ChildSafetyMonitorBot/0.1 (+aggregator of media-reported child-safety incidents in T&T; headlines and links only)";

// Cap per-run article page fetches so a single ingest stays fast and polite.
const MAX_FULLTEXT_FETCHES_PER_FEED = 10;

function decodeEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

interface FeedItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
}

function tag(block: string, name: string): string {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].trim() : "";
}

// Minimal RSS 2.0 parser — all monitored feeds are WordPress or TownNews,
// both of which emit standard <item> blocks.
export function parseRss(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  for (const block of blocks) {
    const title = stripTags(tag(block, "title"));
    const link = decodeEntities(tag(block, "link")).trim();
    const pubDate = tag(block, "pubDate");
    const description = stripTags(tag(block, "description")).slice(0, 1500);
    if (title && link.startsWith("http")) {
      items.push({ title, link, pubDate, description });
    }
  }
  return items;
}

function toIsoDate(pubDate: string): string {
  const d = new Date(pubDate);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

async function fetchArticleText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const paragraphs = html.match(/<p[^>]*>[\s\S]*?<\/p>/gi) ?? [];
    const text = paragraphs
      .map((p) => stripTags(p))
      .filter((t) => t.length > 40)
      .join("\n");
    return text.slice(0, 8000) || null;
  } catch {
    return null;
  }
}

export const saveArticle = internalMutation({
  args: {
    url: v.string(),
    headline: v.string(),
    outlet: v.string(),
    publishedAt: v.string(),
    snippet: v.string(),
  },
  handler: async (ctx, args): Promise<boolean> => {
    const existing = await ctx.db
      .query("articles")
      .withIndex("by_url", (q) => q.eq("url", args.url))
      .unique();
    if (existing) return false;
    await ctx.db.insert("articles", {
      ...args,
      status: "pending",
      fetchedAt: Date.now(),
    });
    return true;
  },
});

export const setFullText = internalMutation({
  args: { url: v.string(), fullText: v.string() },
  handler: async (ctx, { url, fullText }) => {
    const article = await ctx.db
      .query("articles")
      .withIndex("by_url", (q) => q.eq("url", url))
      .unique();
    if (article) await ctx.db.patch(article._id, { fullText });
  },
});

// Polls every monitored feed when the automated pipeline is enabled.
// Run manually with: npx convex run ingest:fetchAllFeeds
export const fetchAllFeeds = internalAction({
  args: {},
  handler: async (ctx) => {
    if (!isAutomatedPipelineEnabled()) {
      return { disabled: PIPELINE_DISABLED_MESSAGE };
    }

    const summary: Record<string, string> = {};

    for (const feed of FEEDS) {
      try {
        const res = await fetch(feed.feedUrl, {
          headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, text/xml, */*" },
        });
        if (!res.ok) {
          summary[feed.outlet] = `feed HTTP ${res.status}`;
          continue;
        }
        const items = parseRss(await res.text());
        let added = 0;
        let textFetches = 0;

        for (const item of items) {
          const isNew = await ctx.runMutation(internal.ingest.saveArticle, {
            url: item.link,
            headline: item.title,
            outlet: feed.outlet,
            publishedAt: toIsoDate(item.pubDate),
            snippet: item.description,
          });
          if (!isNew) continue;
          added++;
          if (textFetches < MAX_FULLTEXT_FETCHES_PER_FEED) {
            textFetches++;
            const text = await fetchArticleText(item.link);
            if (text) {
              await ctx.runMutation(internal.ingest.setFullText, {
                url: item.link,
                fullText: text,
              });
            }
          }
        }
        summary[feed.outlet] = `${items.length} items, ${added} new`;
      } catch (err) {
        summary[feed.outlet] = `error: ${err instanceof Error ? err.message : String(err)}`;
      }
    }

    await ctx.scheduler.runAfter(0, internal.classify.processPending, {});
    return summary;
  },
});

import { v } from "convex/values";
import {
  internalAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import { internal } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";
import {
  AGE_GROUPS,
  CATEGORIES,
  CATEGORY_KEYS,
  GENDERS,
  JUDICIAL_STATUSES,
  OUTCOMES,
  PERPETRATOR_RELATIONSHIPS,
  REGIONS,
} from "../src/lib/taxonomy";
import { isAutomatedPipelineEnabled, PIPELINE_DISABLED_MESSAGE } from "./pipelineConfig";

const BATCH_SIZE = 8;
// Records at or above this confidence auto-publish; the rest stay in the
// moderation queue (published: false) per FR-5.
const AUTO_PUBLISH_CONFIDENCE = 0.75;
// Articles about the same category/region within this window merge into one
// incident record (FR-4).
const DEDUP_WINDOW_DAYS = 4;

// Cheap keyword pre-filter before spending LLM tokens (TR-3 cost controls).
const CHILD_TERMS =
  /\b(child(ren)?|boy|girl|teen(ager)?s?|minors?|bab(y|ies)|infants?|toddlers?|pupils?|students?|schoolboy|schoolgirl|juveniles?|youths?|son|daughter)\b/i;
const HARM_TERMS =
  /\b(murder|kill|shot|shoot|gun|stab|abus|assault|rape|sexual|molest|kidnap|abduct|missing|neglect|abandon|traffick|drown|crash|collision|accident|fire|burn|exploit|porn|bully|violen|wound|injur|dead|death|die[ds]?|beat|grooming|predator)\w*/i;

const EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    relevant: {
      type: "boolean",
      description:
        "True ONLY if the article reports a specific incident in Trinidad and Tobago where a child (under 18) is a victim of crime, abuse, neglect, exploitation, or a serious accident. False for opinion pieces, statistics roundups, incidents abroad, adult-only crimes, or articles that merely mention children incidentally.",
    },
    category: { type: "string", enum: [...CATEGORY_KEYS] },
    subcategory: { type: "string" },
    incidentDate: {
      type: "string",
      description:
        "Date the incident occurred in YYYY-MM-DD format (not the publication date). Use the publication date if the incident date is not stated.",
    },
    region: {
      type: "string",
      enum: [...REGIONS, "Unspecified"],
      description:
        "T&T regional corporation / municipality where the incident occurred, generalised. Never a street address.",
    },
    ageGroup: { type: "string", enum: [...AGE_GROUPS, "Not reported"] },
    gender: { type: "string", enum: [...GENDERS] },
    outcome: { type: "string", enum: [...OUTCOMES] },
    perpetratorRelationship: { type: "string", enum: [...PERPETRATOR_RELATIONSHIPS] },
    judicialStatus: { type: "string", enum: [...JUDICIAL_STATUSES] },
    confidence: {
      type: "number",
      description: "Overall confidence in this classification, 0 to 1.",
    },
    summary: {
      type: "string",
      description:
        "2-3 sentence neutral summary of the incident as reported. MUST NOT contain the child's name, school, street address, or any identifying detail. Refer to the victim only by age group. Do not name accused persons unless the article reports they were charged.",
    },
    piiRisk: {
      type: "boolean",
      description:
        "True if a faithful summary cannot avoid identifying the child (e.g. extremely small community plus unique details).",
    },
  },
  required: ["relevant", "confidence"],
} as const;

const SYSTEM_PROMPT = `You classify Trinidad and Tobago news articles for a child-protection incident monitor. You extract structured data about incidents where children (under 18) are victims of crime or serious adverse events. You are precise, conservative, and you never include identifying information about child victims. Category definitions: ${CATEGORY_KEYS.map(
  (k) => `${k} = ${CATEGORIES[k].label}`
).join("; ")}.`;

interface Extraction {
  relevant: boolean;
  category?: string;
  subcategory?: string;
  incidentDate?: string;
  region?: string;
  ageGroup?: string;
  gender?: string;
  outcome?: string;
  perpetratorRelationship?: string;
  judicialStatus?: string;
  confidence: number;
  summary?: string;
  piiRisk?: boolean;
}

async function extractWithLlm(
  apiKey: string,
  model: string,
  article: Doc<"articles">
): Promise<Extraction> {
  const articleText = [
    `Outlet: ${article.outlet}`,
    `Published: ${article.publishedAt}`,
    `Headline: ${article.headline}`,
    `Text: ${article.fullText ?? article.snippet}`,
  ].join("\n");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: articleText },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "record_classification",
            description: "Record the classification and extraction for this article.",
            parameters: EXTRACTION_SCHEMA,
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "record_classification" } },
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  const data = await res.json();
  const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
  if (!toolCall?.function?.arguments) {
    throw new Error("No function call in OpenAI response");
  }
  return JSON.parse(toolCall.function.arguments) as Extraction;
}

export const listPending = internalQuery({
  args: { limit: v.number() },
  handler: async (ctx, { limit }) => {
    return ctx.db
      .query("articles")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .take(limit);
  },
});

export const markArticle = internalMutation({
  args: {
    articleId: v.id("articles"),
    status: v.union(v.literal("irrelevant"), v.literal("classified"), v.literal("error")),
    statusDetail: v.optional(v.string()),
    incidentId: v.optional(v.id("incidents")),
  },
  handler: async (ctx, { articleId, ...rest }) => {
    await ctx.db.patch(articleId, rest);
  },
});

export const recordClassification = internalMutation({
  args: {
    articleId: v.id("articles"),
    extraction: v.any(),
  },
  handler: async (ctx, { articleId, extraction }) => {
    const article = await ctx.db.get(articleId);
    if (!article) return null;
    const e = extraction as Required<Extraction>;

    const incidentDate =
      e.incidentDate && /^\d{4}-\d{2}-\d{2}$/.test(e.incidentDate)
        ? e.incidentDate
        : article.publishedAt.slice(0, 10);

    const source = {
      outlet: article.outlet,
      outletUrl: article.url,
      headline: article.headline,
      publishedAt: article.publishedAt.slice(0, 10),
      type: "primary" as const,
    };

    // Dedup/story-linking: same category + region within the window merges
    // into the existing incident as a follow-up citation.
    const candidates = await ctx.db
      .query("incidents")
      .withIndex("by_published_date")
      .collect();
    const windowMs = DEDUP_WINDOW_DAYS * 24 * 3600 * 1000;
    const existing = candidates.find(
      (i) =>
        i.category === e.category &&
        i.region === e.region &&
        Math.abs(new Date(i.incidentDate).getTime() - new Date(incidentDate).getTime()) <=
          windowMs
    );

    if (existing) {
      if (!existing.sources.some((s) => s.outletUrl === article.url)) {
        await ctx.db.patch(existing._id, {
          sources: [...existing.sources, { ...source, type: "follow-up" as const }],
          // Follow-ups often carry judicial updates.
          judicialStatus: e.judicialStatus ?? existing.judicialStatus,
        });
      }
      await ctx.db.patch(articleId, { status: "classified", incidentId: existing._id });
      return existing.recordId;
    }

    const year = Number(incidentDate.slice(0, 4)) || new Date().getFullYear();
    const count = candidates.length + 1;
    const recordId = `CSIM-${year}-${String(count).padStart(4, "0")}`;
    const published = e.relevant && e.confidence >= AUTO_PUBLISH_CONFIDENCE && !e.piiRisk;

    const incidentId = await ctx.db.insert("incidents", {
      recordId,
      category: e.category ?? "other",
      subcategory: e.subcategory ?? "Other adverse event",
      incidentDate,
      region: e.region ?? "Unspecified",
      ageGroup: e.ageGroup ?? "Not reported",
      gender: e.gender ?? "Not reported",
      outcome: e.outcome ?? "Ongoing / unknown",
      perpetratorRelationship: e.perpetratorRelationship ?? "Unknown / not reported",
      judicialStatus: e.judicialStatus ?? "Reported",
      confidence: e.confidence,
      summary: e.summary ?? article.headline,
      published,
      sources: [source],
    });
    await ctx.db.patch(articleId, { status: "classified", incidentId });
    return recordId;
  },
});

// LLM classification — disabled by default (see README “Planned features”).
// Run manually with: npx convex run classify:processPending
export const processPending = internalAction({
  args: {},
  handler: async (ctx): Promise<string> => {
    if (!isAutomatedPipelineEnabled()) {
      return PIPELINE_DISABLED_MESSAGE;
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return "OPENAI_API_KEY not set. Set it with: npx convex env set OPENAI_API_KEY <key>";
    }
    const model = process.env.CLASSIFIER_MODEL ?? "gpt-4o-mini";

    const pending = await ctx.runQuery(internal.classify.listPending, { limit: BATCH_SIZE });
    let classified = 0;
    let filtered = 0;
    let errors = 0;

    for (const article of pending) {
      const haystack = `${article.headline} ${article.snippet} ${article.fullText ?? ""}`;
      if (!CHILD_TERMS.test(haystack) || !HARM_TERMS.test(haystack)) {
        await ctx.runMutation(internal.classify.markArticle, {
          articleId: article._id,
          status: "irrelevant",
          statusDetail: "keyword pre-filter",
        });
        filtered++;
        continue;
      }

      try {
        const extraction = await extractWithLlm(apiKey, model, article);
        if (!extraction.relevant) {
          await ctx.runMutation(internal.classify.markArticle, {
            articleId: article._id,
            status: "irrelevant",
            statusDetail: `LLM: not relevant (confidence ${extraction.confidence})`,
          });
          filtered++;
        } else {
          await ctx.runMutation(internal.classify.recordClassification, {
            articleId: article._id,
            extraction,
          });
          classified++;
        }
      } catch (err) {
        await ctx.runMutation(internal.classify.markArticle, {
          articleId: article._id,
          status: "error",
          statusDetail: err instanceof Error ? err.message.slice(0, 500) : String(err),
        });
        errors++;
      }
    }

    // Keep draining the queue until it is empty.
    if (pending.length === BATCH_SIZE) {
      await ctx.scheduler.runAfter(5_000, internal.classify.processPending, {});
    }
    return `processed ${pending.length}: ${classified} incidents, ${filtered} irrelevant, ${errors} errors`;
  },
});

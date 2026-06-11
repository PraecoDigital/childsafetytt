// RSS feed sources for the planned ingestion pipeline (convex/ingest.ts).
// Disabled until AUTOMATED_PIPELINE_ENABLED=true — see README “Planned features”.
export const FEEDS = [
  {
    outlet: "Newsday",
    outletUrl: "https://newsday.co.tt",
    feedUrl: "https://newsday.co.tt/feed/",
  },
  {
    outlet: "CNC3",
    outletUrl: "https://www.cnc3.co.tt",
    feedUrl: "https://www.cnc3.co.tt/feed/",
  },
  {
    outlet: "Izzso",
    outletUrl: "https://izzso.com",
    feedUrl: "https://izzso.com/feed/",
  },
  {
    outlet: "Trinidad Express",
    outletUrl: "https://trinidadexpress.com",
    feedUrl:
      "https://trinidadexpress.com/search/?f=rss&t=article&c=news&l=25&s=start_time&sd=desc",
  },
] as const;

export const PLANNED_OUTLETS = ["Trinidad and Tobago Guardian", "Loop News TT", "TV6"] as const;

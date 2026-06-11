import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  incidents: defineTable({
    recordId: v.string(),
    category: v.string(),
    subcategory: v.string(),
    incidentDate: v.string(), // ISO date (YYYY-MM-DD)
    region: v.string(),
    ageGroup: v.string(),
    gender: v.string(),
    outcome: v.string(),
    perpetratorRelationship: v.string(),
    judicialStatus: v.string(),
    confidence: v.number(),
    summary: v.string(),
    published: v.boolean(),
    sources: v.array(
      v.object({
        outlet: v.string(),
        outletUrl: v.string(),
        headline: v.string(),
        publishedAt: v.string(),
        type: v.union(v.literal("primary"), v.literal("follow-up")),
      })
    ),
  })
    .index("by_recordId", ["recordId"])
    .index("by_published_date", ["published", "incidentDate"]),

  // Raw ingested news articles, kept separate from derived incident records.
  articles: defineTable({
    url: v.string(),
    headline: v.string(),
    outlet: v.string(),
    publishedAt: v.string(), // ISO date-time
    snippet: v.string(),
    fullText: v.optional(v.string()),
    status: v.union(
      v.literal("pending"), // awaiting classification
      v.literal("irrelevant"), // filtered out (no child victim)
      v.literal("classified"), // produced or updated an incident
      v.literal("error")
    ),
    statusDetail: v.optional(v.string()),
    incidentId: v.optional(v.id("incidents")),
    fetchedAt: v.number(),
  })
    .index("by_url", ["url"])
    .index("by_status", ["status"]),
});

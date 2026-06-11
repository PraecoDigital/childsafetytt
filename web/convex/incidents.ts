import { query } from "./_generated/server";
import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import type { Incident } from "../src/lib/taxonomy";

function toIncident(doc: Doc<"incidents">): Incident {
  return {
    id: doc.recordId,
    category: doc.category as Incident["category"],
    subcategory: doc.subcategory,
    incidentDate: doc.incidentDate,
    region: doc.region as Incident["region"],
    ageGroup: doc.ageGroup as Incident["ageGroup"],
    gender: doc.gender as Incident["gender"],
    outcome: doc.outcome as Incident["outcome"],
    perpetratorRelationship: doc.perpetratorRelationship as Incident["perpetratorRelationship"],
    judicialStatus: doc.judicialStatus as Incident["judicialStatus"],
    confidence: doc.confidence,
    summary: doc.summary,
    sources: doc.sources,
  };
}

// Returns all published incidents, newest first. At MVP scale (hundreds to a
// few thousand records) a full read keeps the public site simple; move to
// paginated/aggregated queries as the archive grows.
export const listPublished = query({
  args: {},
  handler: async (ctx): Promise<Incident[]> => {
    const docs = await ctx.db
      .query("incidents")
      .withIndex("by_published_date", (q) => q.eq("published", true))
      .order("desc")
      .collect();
    return docs.map(toIncident);
  },
});

export const getByRecordId = query({
  args: { recordId: v.string() },
  handler: async (ctx, { recordId }): Promise<Incident | null> => {
    const doc = await ctx.db
      .query("incidents")
      .withIndex("by_recordId", (q) => q.eq("recordId", recordId))
      .unique();
    return doc && doc.published ? toIncident(doc) : null;
  },
});

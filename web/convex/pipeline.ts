import { internalMutation, internalQuery } from "./_generated/server";

// Operational snapshot of the ingestion pipeline.
// Run with: npx convex run pipeline:status
export const status = internalQuery({
  args: {},
  handler: async (ctx) => {
    const articles = await ctx.db.query("articles").collect();
    const incidents = await ctx.db.query("incidents").collect();

    const byStatus: Record<string, number> = {};
    const byOutlet: Record<string, number> = {};
    for (const a of articles) {
      byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
      byOutlet[a.outlet] = (byOutlet[a.outlet] ?? 0) + 1;
    }

    return {
      articles: { total: articles.length, byStatus, byOutlet },
      incidents: {
        total: incidents.length,
        published: incidents.filter((i) => i.published).length,
        moderationQueue: incidents.filter((i) => !i.published).length,
      },
      recentErrors: articles
        .filter((a) => a.status === "error")
        .slice(0, 5)
        .map((a) => ({ headline: a.headline, detail: a.statusDetail })),
    };
  },
});

// Reset articles stuck in error (e.g. after fixing API quota) back to pending.
// Run with: npx convex run pipeline:resetErrors
export const resetErrors = internalMutation({
  args: {},
  handler: async (ctx) => {
    const articles = await ctx.db.query("articles").collect();
    const errors = articles.filter((a) => a.status === "error");
    for (const a of errors) {
      await ctx.db.patch(a._id, { status: "pending", statusDetail: undefined });
    }
    return { reset: errors.length };
  },
});

import { internalMutation } from "./_generated/server";
import { INCIDENTS } from "../src/lib/demoData";

// Seeds the demonstration dataset. Run with:
//   npx convex run seed:run
// Replaces any existing records so it is safe to re-run.
export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("incidents").collect();
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    for (const incident of INCIDENTS) {
      const { id, ...rest } = incident;
      await ctx.db.insert("incidents", {
        recordId: id,
        ...rest,
        published: true,
      });
    }

    return { seeded: INCIDENTS.length, removed: existing.length };
  },
});

// Removes ALL incident records (demo or real). Articles are kept.
// Run with: npx convex run seed:clear
export const clear = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("incidents").collect();
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }
    return { removed: existing.length };
  },
});

import { cronJobs } from "convex/server";
// import { internal } from "./_generated/api";

const crons = cronJobs();

// Automated crons are disabled until the ingestion + LLM classification pipeline
// is enabled (see README “Planned features”). When ready:
//
// crons.interval("ingest news feeds", { hours: 6 }, internal.ingest.fetchAllFeeds, {});
// crons.interval("classify pending articles", { hours: 2 }, internal.classify.processPending, {});

export default crons;

// Automated news ingestion and LLM classification are implemented in convex/ but
// disabled by default. Enable when ready by setting in the Convex deployment:
//   AUTOMATED_PIPELINE_ENABLED=true
//   OPENAI_API_KEY=<key>
export function isAutomatedPipelineEnabled(): boolean {
  return process.env.AUTOMATED_PIPELINE_ENABLED === "true";
}

export const PIPELINE_DISABLED_MESSAGE =
  "Automated pipeline is disabled. Set AUTOMATED_PIPELINE_ENABLED=true and OPENAI_API_KEY to enable news ingestion and LLM classification.";

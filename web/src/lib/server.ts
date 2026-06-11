import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import type { Incident } from "./taxonomy";

export async function getAllIncidents(): Promise<Incident[]> {
  return fetchQuery(api.incidents.listPublished, {});
}

export async function getIncidentByRecordId(recordId: string): Promise<Incident | null> {
  return fetchQuery(api.incidents.getByRecordId, { recordId });
}

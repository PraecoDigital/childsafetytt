import type { Metadata } from "next";
import { IncidentExplorer } from "@/components/IncidentExplorer";
import { ArchiveNotice, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Incident Explorer",
  description:
    "Search and filter media-reported incidents affecting children in Trinidad and Tobago by category, region, date, age group, and outcome.",
};

export default function IncidentsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <PageHeader
        title="Incident Explorer"
        description="Every record is derived from public news coverage, reviewed before publication, and linked to its original sources. Locations are generalised to the municipality level and no identifying details about child victims are recorded."
      />
      <ArchiveNotice />
      <IncidentExplorer />
    </div>
  );
}

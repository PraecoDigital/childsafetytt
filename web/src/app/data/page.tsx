import type { Metadata } from "next";
import { Card, ArchiveNotice, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Data Access",
  description:
    "Export aggregate statistics on media-reported incidents affecting children in Trinidad and Tobago as CSV or JSON, and learn how researchers can request record-level data.",
};

const EXPORTS = [
  {
    dataset: "monthly",
    title: "Monthly incidents by category",
    description: "One row per month with totals and a column for each incident category.",
  },
  {
    dataset: "categories",
    title: "Totals by category",
    description: "Aggregate incident counts for each classification category.",
  },
  {
    dataset: "regions",
    title: "Totals by region",
    description: "Aggregate incident counts by regional corporation / municipality.",
  },
] as const;

export default function DataPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <PageHeader
        title="Data Access"
        description="Aggregate, anonymised statistics are freely available for download. All exports carry the same caveat as the site itself: these are media-reported incidents, not incidence rates."
      />
      <ArchiveNotice />

      <div className="space-y-4">
        {EXPORTS.map((e) => (
          <Card key={e.dataset}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="font-semibold">{e.title}</p>
                <p className="mt-0.5 text-sm text-ink-soft">{e.description}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <a
                  href={`/api/export?dataset=${e.dataset}&format=csv`}
                  className="rounded-md px-3.5 py-2 text-sm font-semibold text-white"
                  style={{ background: "var(--color-teal-deep)" }}
                  download
                >
                  CSV
                </a>
                <a
                  href={`/api/export?dataset=${e.dataset}&format=json`}
                  className="rounded-md border border-line bg-white px-3.5 py-2 text-sm font-semibold"
                  style={{ color: "var(--color-teal-deep)" }}
                  download
                >
                  JSON
                </a>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Record-level data for researchers">
        <div className="text-sm leading-relaxed space-y-3">
          <p>
            Researchers affiliated with academic institutions, NGOs, or government agencies can
            request access to anonymised record-level data (category, month, region, age group,
            outcome — never free-text summaries or source links that could enable
            re-identification). Requests are reviewed against our ethical safeguards.
          </p>
          <p className="text-ink-soft">
            (The request workflow is being set up. A public
            rate-limited aggregate API is planned for a future phase.)
          </p>
        </div>
      </Card>

      <Card title="Citation">
        <p className="text-sm leading-relaxed">
          Please cite as: <em>Trinidad &amp; Tobago Child Safety Incident Monitor — archive of
          media-reported incidents</em>, including the date you accessed the data. Always describe
          figures as &ldquo;media-reported incidents&rdquo;, never as crime rates.
        </p>
      </Card>
    </div>
  );
}

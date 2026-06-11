import type { Metadata } from "next";
import { MonthlyTrendChart, SimpleBarChart, StackedCategoryTrendChart } from "@/components/charts";
import { Card, ArchiveNotice, PageHeader } from "@/components/ui";
import { getAllIncidents } from "@/lib/server";
import { monthlyTrend } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Trends & Insights",
  description:
    "Trend analysis of media-reported incidents affecting children in Trinidad and Tobago: seasonal patterns, category trends, and missing-children outcomes.",
};

const HOLIDAY_MONTHS = new Set([6, 7, 11]); // July, August, December (0-indexed)

export const dynamic = "force-dynamic";

export default async function TrendsPage() {
  const incidents = await getAllIncidents();
  const trend = monthlyTrend(incidents);

  const holidayMonths = trend.filter((d) => HOLIDAY_MONTHS.has(Number(d.month.slice(5)) - 1));
  const termMonths = trend.filter((d) => !HOLIDAY_MONTHS.has(Number(d.month.slice(5)) - 1));
  const avg = (rows: typeof trend) =>
    rows.length === 0
      ? 0
      : Math.round((rows.reduce((n, d) => n + d.total, 0) / rows.length) * 10) / 10;
  const termVsHoliday = [
    { name: "School term months", value: avg(termMonths) },
    { name: "Holiday months (Jul/Aug/Dec)", value: avg(holidayMonths) },
  ];

  const missing = incidents.filter((i) => i.category === "abduction_missing");
  const missingOutcomes = ["Rescued / found safe", "Ongoing / unknown", "Fatality", "Injury"].map(
    (o) => ({
      name: o,
      value: missing.filter((i) => i.outcome === o).length,
    })
  );

  const fatalTrend = monthlyTrend(incidents.filter((i) => i.outcome === "Fatality"));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <PageHeader
        title="Trends &amp; Insights"
        description="Curated analyses of patterns in media-reported incidents. All figures describe reporting volume, not underlying incidence — coverage varies by outlet, region, and news cycle."
      />
      <ArchiveNotice />

      <Card
        title="Incidents by category over time"
        subtitle="Stacked monthly counts across the full classification taxonomy"
      >
        <StackedCategoryTrendChart data={trend} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="School term vs. holiday patterns"
          subtitle="Average reported incidents per month. Holiday months historically see more accident and missing-child reports."
        >
          <SimpleBarChart data={termVsHoliday} color="#c99a2e" />
        </Card>
        <Card
          title="Missing children: reported outcomes"
          subtitle={`${missing.length} abduction / missing-child records in the archive`}
        >
          <SimpleBarChart data={missingOutcomes} color="#3d7ba8" />
        </Card>
      </div>

      <Card
        title="Reported fatalities over time"
        subtitle="Monthly count of incidents reported as fatal, all categories"
      >
        <MonthlyTrendChart data={fatalTrend} />
      </Card>

      <Card title="Annual summary reports">
        <p className="text-sm text-ink-soft leading-relaxed">
          Downloadable annual summary reports (PDF) compiling the year&apos;s reported incidents,
          regional breakdowns, and methodology notes are planned for the next release. In the
          meantime, aggregate statistics can be exported from the{" "}
          <a href="/data" className="underline underline-offset-2" style={{ color: "var(--color-teal-deep)" }}>
            Data Access
          </a>{" "}
          page.
        </p>
      </Card>
    </div>
  );
}

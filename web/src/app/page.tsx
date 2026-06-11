import Link from "next/link";
import {
  CategoryBarChart,
  DistributionPieChart,
  MonthlyTrendChart,
  RegionBarChart,
  SimpleBarChart,
} from "@/components/charts";
import { Card, ArchiveNotice, StatCard } from "@/components/ui";
import { getAllIncidents } from "@/lib/server";
import {
  categoryBreakdown,
  countBy,
  formatMonth,
  headlineStats,
  monthlyTrend,
  regionBreakdown,
} from "@/lib/stats";
import { AGE_GROUPS, GENDERS } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const incidents = await getAllIncidents();
  const stats = headlineStats(incidents);
  const trend = monthlyTrend(incidents);
  const categories = categoryBreakdown(incidents);
  const regions = regionBreakdown(incidents);

  const ageCounts = countBy(incidents, (i) => i.ageGroup);
  const ageData = AGE_GROUPS.map((g) => ({ name: g, value: ageCounts[g] ?? 0 }));
  const genderCounts = countBy(incidents, (i) => i.gender);
  const genderData = GENDERS.map((g) => ({ name: g, value: genderCounts[g] ?? 0 }));

  const yoyUp = stats.yoyChangePct >= 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Media-reported incidents affecting children in Trinidad &amp; Tobago
          </h1>
          <p className="mt-2 max-w-3xl text-ink-soft">
            Aggregated from public news coverage across local outlets, classified and reviewed
            before publication. These figures reflect <strong>reported</strong> incidents only and
            are not a measure of true incidence.{" "}
            <Link href="/methodology" className="underline underline-offset-2" style={{ color: "var(--color-teal-deep)" }}>
              Read the methodology
            </Link>
            .
          </p>
        </div>
        <ArchiveNotice />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Incidents · last 12 months"
          value={stats.last12Months.toLocaleString()}
          detail={`${yoyUp ? "▲" : "▼"} ${Math.abs(stats.yoyChangePct)}% vs. prior 12 months`}
          accent={yoyUp ? "up" : "down"}
        />
        <StatCard
          label="Fatalities · last 12 months"
          value={stats.fatalities.toLocaleString()}
          detail="As reported in media coverage"
          accent="neutral"
        />
        <StatCard
          label="Most reported region"
          value={stats.topRegion}
          detail={`Most reported category: ${stats.topCategory}`}
          accent="neutral"
        />
        <StatCard
          label="Archive size"
          value={stats.total.toLocaleString()}
          detail={`${stats.sourceArticles.toLocaleString()} source articles`}
          accent="neutral"
        />
      </div>

      {stats.total === 0 && (
        <Card title="Archive awaiting records">
          <p className="text-sm text-ink-soft leading-relaxed">
            No incident records have been published yet. The public site, search, charts, and data
            exports are ready — records will appear here once incidents are added to the database.
            Automated ingestion and AI classification from local news feeds are a planned feature.
          </p>
        </Card>
      )}

      <Card
        title="Reported incidents over time"
        subtitle={`Monthly count of media-reported incidents, ${formatMonth(stats.earliestMonth)} – ${formatMonth(stats.latestMonth)}`}
      >
        <MonthlyTrendChart data={trend} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="By category" subtitle="All incidents in the archive, by classification">
          <CategoryBarChart data={categories} />
        </Card>
        <Card
          title="By region"
          subtitle="Incidents by regional corporation / municipality (generalised locations)"
        >
          <RegionBarChart data={regions} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Age group distribution" subtitle="Victim age groups as reported; never exact ages">
          <SimpleBarChart data={ageData} />
        </Card>
        <Card title="Gender distribution" subtitle="Where reported by the source outlet">
          <DistributionPieChart data={genderData} colors={["#b14a8f", "#3d7ba8", "#9aa3ad"]} />
        </Card>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-semibold">Explore the full archive</h2>
            <p className="mt-0.5 text-sm text-ink-soft">
              Search and filter every incident record by category, region, date, age group, and outcome
              — each linked to its original news sources.
            </p>
          </div>
          <Link
            href="/incidents"
            className="shrink-0 rounded-md px-4 py-2.5 text-sm font-semibold text-white text-center"
            style={{ background: "var(--color-teal-deep)" }}
          >
            Open Incident Explorer
          </Link>
        </div>
      </Card>
    </div>
  );
}

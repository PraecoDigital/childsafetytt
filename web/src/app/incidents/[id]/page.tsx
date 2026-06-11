import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryBadge, Card } from "@/components/ui";
import { getIncidentByRecordId } from "@/lib/server";
import { CATEGORIES } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const incident = await getIncidentByRecordId(id);
  if (!incident) return { title: "Incident not found" };
  return {
    title: `${incident.id} · ${CATEGORIES[incident.category].label}`,
    description: `Media-reported incident record: ${CATEGORIES[incident.category].label} in ${incident.region}.`,
  };
}

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-TT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-soft">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{value}</dd>
    </div>
  );
}

export default async function IncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const incident = await getIncidentByRecordId(id);
  if (!incident) notFound();

  const cat = CATEGORIES[incident.category];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <nav className="text-sm text-ink-soft">
        <Link href="/incidents" className="underline underline-offset-2" style={{ color: "var(--color-teal-deep)" }}>
          ← Back to Incident Explorer
        </Link>
      </nav>

      <div className="rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink-soft">
        <strong className="text-ink">Content note:</strong> this record describes a reported
        incident of harm to a child, as covered in the media. If you or a child needs help, call{" "}
        <strong className="text-ink">999</strong> (emergency) or <strong className="text-ink">996</strong>{" "}
        (Children&apos;s Authority).
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge label={cat.label} color={cat.color} />
          <span className="text-sm text-ink-soft">{incident.subcategory}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Incident record {incident.id}
        </h1>
        <p className="text-sm text-ink-soft">
          As reported in media · incident date {formatDate(incident.incidentDate)} ·{" "}
          {incident.region}
        </p>
      </header>

      <Card title="Summary (as reported in media)">
        <p className="text-sm leading-relaxed">{incident.summary}</p>
      </Card>

      <Card title="Structured record">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <Field label="Incident date" value={formatDate(incident.incidentDate)} />
          <Field label="Region" value={incident.region} />
          <Field label="Age group" value={incident.ageGroup} />
          <Field label="Gender" value={incident.gender} />
          <Field label="Outcome" value={incident.outcome} />
          <Field label="Perpetrator relationship" value={incident.perpetratorRelationship} />
          <Field label="Judicial status" value={incident.judicialStatus} />
          <Field label="Classification confidence" value={`${Math.round(incident.confidence * 100)}%`} />
          <Field label="Record ID" value={incident.id} />
        </dl>
      </Card>

      <Card
        title="Source articles"
        subtitle="Headlines and links only — full articles remain with the original outlets."
      >
        <ul className="divide-y divide-line">
          {incident.sources.map((s, idx) => (
            <li key={idx} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <a
                  href={s.outletUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium underline underline-offset-2"
                  style={{ color: "var(--color-teal-deep)" }}
                >
                  {s.headline}
                </a>
                <span className="text-xs text-ink-soft">
                  {s.outlet} · {formatDate(s.publishedAt)} ·{" "}
                  {s.type === "primary" ? "primary report" : "follow-up"}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-xs text-ink-soft leading-relaxed">
        This record reflects information published by news media and may be incomplete or
        superseded by later reporting. It is not an official record. To request a correction or
        takedown, see the{" "}
        <Link href="/methodology#corrections" className="underline underline-offset-2">
          corrections process
        </Link>
        .
      </p>
    </div>
  );
}

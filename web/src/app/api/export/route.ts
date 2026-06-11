import { NextRequest } from "next/server";
import { getAllIncidents } from "@/lib/server";
import { categoryBreakdown, monthlyTrend, regionBreakdown } from "@/lib/stats";
import { CATEGORIES, CATEGORY_KEYS, Incident } from "@/lib/taxonomy";

type Row = Record<string, string | number>;

function buildDataset(dataset: string, incidents: Incident[]): { rows: Row[]; name: string } {
  switch (dataset) {
    case "categories":
      return {
        name: "incidents-by-category",
        rows: categoryBreakdown(incidents).map((c) => ({ category: c.name, incidents: c.count })),
      };
    case "regions":
      return {
        name: "incidents-by-region",
        rows: regionBreakdown(incidents).map((r) => ({ region: r.region, incidents: r.count })),
      };
    case "monthly":
    default:
      return {
        name: "incidents-monthly-by-category",
        rows: monthlyTrend(incidents).map((m) => {
          const row: Row = { month: m.month, total: m.total };
          for (const key of CATEGORY_KEYS) row[CATEGORIES[key].label] = m[key] as number;
          return row;
        }),
      };
  }
}

function toCsv(rows: Row[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    headers.map(escape).join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ].join("\n");
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const incidents = await getAllIncidents();
  const { rows, name } = buildDataset(params.get("dataset") ?? "monthly", incidents);
  const format = params.get("format") === "json" ? "json" : "csv";

  const meta = {
    source: "T&T Child Safety Incident Monitor",
    note: "Counts reflect media-reported incidents only, not actual incidence rates.",
    generated: new Date().toISOString(),
  };

  if (format === "json") {
    return Response.json(
      { meta, data: rows },
      { headers: { "Content-Disposition": `attachment; filename="${name}.json"` } }
    );
  }

  return new Response(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}.csv"`,
    },
  });
}

import { CATEGORIES, CATEGORY_KEYS, CategoryKey, Incident } from "./taxonomy";

export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function formatMonth(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-TT", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

export interface MonthlyDatum {
  month: string;
  label: string;
  total: number;
  // per-category counts keyed by CategoryKey
  [key: string]: string | number;
}

export function monthlyTrend(incidents: Incident[]): MonthlyDatum[] {
  const map = new Map<string, MonthlyDatum>();
  for (const i of incidents) {
    const key = monthKey(i.incidentDate);
    if (!map.has(key)) {
      const datum: MonthlyDatum = { month: key, label: formatMonth(key), total: 0 };
      for (const c of CATEGORY_KEYS) datum[c] = 0;
      map.set(key, datum);
    }
    const d = map.get(key)!;
    d.total += 1;
    d[i.category] = (d[i.category] as number) + 1;
  }
  return [...map.values()].sort((a, b) => (a.month < b.month ? -1 : 1));
}

export function countBy<K extends string>(incidents: Incident[], fn: (i: Incident) => K): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const i of incidents) {
    const k = fn(i);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

export interface HeadlineStats {
  total: number;
  last12Months: number;
  prior12Months: number;
  yoyChangePct: number;
  fatalities: number;
  topRegion: string;
  topCategory: string;
  sourceArticles: number;
  earliestMonth: string;
  latestMonth: string;
}

export function headlineStats(incidents: Incident[]): HeadlineStats {
  if (incidents.length === 0) {
    const now = new Date().toISOString().slice(0, 7);
    return {
      total: 0,
      last12Months: 0,
      prior12Months: 0,
      yoyChangePct: 0,
      fatalities: 0,
      topRegion: "—",
      topCategory: "—",
      sourceArticles: 0,
      earliestMonth: now,
      latestMonth: now,
    };
  }

  // Anchor the 12-month windows to the most recent incident in the archive.
  const latest = incidents.reduce((max, i) => (i.incidentDate > max ? i.incidentDate : max), "");
  const earliest = incidents.reduce(
    (min, i) => (i.incidentDate < min ? i.incidentDate : min),
    latest
  );
  const [endYear, endMonth] = latest.split("-").map(Number);
  const cutoff12 = new Date(Date.UTC(endYear, endMonth - 1 - 11, 1)).toISOString().slice(0, 10);
  const cutoff24 = new Date(Date.UTC(endYear, endMonth - 1 - 23, 1)).toISOString().slice(0, 10);

  const last12 = incidents.filter((i) => i.incidentDate >= cutoff12);
  const prior12 = incidents.filter((i) => i.incidentDate >= cutoff24 && i.incidentDate < cutoff12);

  const regionCounts = countBy(last12, (i) => i.region);
  const topRegion = Object.entries(regionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const categoryCounts = countBy(last12, (i) => i.category);
  const topCategoryKey = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as
    | CategoryKey
    | undefined;

  return {
    total: incidents.length,
    last12Months: last12.length,
    prior12Months: prior12.length,
    yoyChangePct:
      prior12.length > 0
        ? Math.round(((last12.length - prior12.length) / prior12.length) * 1000) / 10
        : 0,
    fatalities: last12.filter((i) => i.outcome === "Fatality").length,
    topRegion,
    topCategory: topCategoryKey ? CATEGORIES[topCategoryKey].label : "—",
    sourceArticles: incidents.reduce((n, i) => n + i.sources.length, 0),
    earliestMonth: monthKey(earliest),
    latestMonth: monthKey(latest),
  };
}

export function categoryBreakdown(incidents: Incident[]) {
  const counts = countBy(incidents, (i) => i.category);
  return CATEGORY_KEYS.map((key) => ({
    key,
    name: CATEGORIES[key].label,
    color: CATEGORIES[key].color,
    count: counts[key] ?? 0,
  })).sort((a, b) => b.count - a.count);
}

export function regionBreakdown(incidents: Incident[]) {
  const counts = countBy(incidents, (i) => i.region);
  return Object.entries(counts)
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count);
}

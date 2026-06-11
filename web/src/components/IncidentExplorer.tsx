"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  AGE_GROUPS,
  CATEGORIES,
  CATEGORY_KEYS,
  CategoryKey,
  OUTCOMES,
  REGIONS,
} from "@/lib/taxonomy";
import { CategoryBadge } from "@/components/ui";

const PAGE_SIZE = 20;

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-line bg-white px-2.5 py-2 text-sm text-ink"
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function IncidentExplorer() {
  const incidents = useQuery(api.incidents.listPublished, {});
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [outcome, setOutcome] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (incidents ?? []).filter((i) => {
      if (category && i.category !== category) return false;
      if (region && i.region !== region) return false;
      if (ageGroup && i.ageGroup !== ageGroup) return false;
      if (outcome && i.outcome !== outcome) return false;
      if (from && i.incidentDate < from) return false;
      if (to && i.incidentDate > to) return false;
      if (q) {
        const haystack = [
          i.id,
          i.summary,
          i.subcategory,
          CATEGORIES[i.category].label,
          i.region,
          ...i.sources.map((s) => s.headline),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [incidents, query, category, region, ageGroup, outcome, from, to]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetPage = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-line bg-white p-5 shadow-sm space-y-4">
        <input
          type="search"
          value={query}
          onChange={(e) => resetPage(setQuery)(e.target.value)}
          placeholder="Search summaries, headlines, regions, record IDs…"
          className="w-full rounded-md border border-line px-3.5 py-2.5 text-sm"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Select
            label="Category"
            value={category}
            onChange={resetPage(setCategory)}
            options={CATEGORY_KEYS.map((k) => ({ value: k, label: CATEGORIES[k].label }))}
          />
          <Select
            label="Region"
            value={region}
            onChange={resetPage(setRegion)}
            options={REGIONS.map((r) => ({ value: r, label: r }))}
          />
          <Select
            label="Age group"
            value={ageGroup}
            onChange={resetPage(setAgeGroup)}
            options={AGE_GROUPS.map((a) => ({ value: a, label: a }))}
          />
          <Select
            label="Outcome"
            value={outcome}
            onChange={resetPage(setOutcome)}
            options={OUTCOMES.map((o) => ({ value: o, label: o }))}
          />
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            From
            <input
              type="date"
              value={from}
              onChange={(e) => resetPage(setFrom)(e.target.value)}
              className="rounded-md border border-line bg-white px-2.5 py-2 text-sm text-ink"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
            To
            <input
              type="date"
              value={to}
              onChange={(e) => resetPage(setTo)(e.target.value)}
              className="rounded-md border border-line bg-white px-2.5 py-2 text-sm text-ink"
            />
          </label>
        </div>
        <p className="text-sm text-ink-soft">
          {incidents === undefined ? (
            "Loading archive…"
          ) : (
            <>
              <strong className="text-ink">{filtered.length.toLocaleString()}</strong>{" "}
              {filtered.length === 1 ? "incident matches" : "incidents match"} your filters.
            </>
          )}
        </p>
      </div>

      {incidents === undefined && (
        <div className="space-y-3" aria-hidden>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-line bg-white" />
          ))}
        </div>
      )}

      <ul className="space-y-3">
        {pageItems.map((i) => {
          const cat = CATEGORIES[i.category as CategoryKey];
          return (
            <li key={i.id}>
              <Link
                href={`/incidents/${i.id}`}
                className="block rounded-xl border border-line bg-white p-5 shadow-sm transition-colors hover:border-teal-700/40"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                  <CategoryBadge label={cat.label} color={cat.color} />
                  <span>{i.subcategory}</span>
                  <span aria-hidden>·</span>
                  <time dateTime={i.incidentDate}>
                    {new Date(i.incidentDate + "T00:00:00Z").toLocaleDateString("en-TT", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </time>
                  <span aria-hidden>·</span>
                  <span>{i.region}</span>
                  {i.outcome === "Fatality" && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 font-medium text-red-800">
                      Fatality
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink line-clamp-2">{i.summary}</p>
                <p className="mt-2 text-xs text-ink-soft">
                  {i.id} · age group {i.ageGroup} · {i.sources.length} source
                  {i.sources.length === 1 ? "" : "s"}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      {incidents !== undefined && filtered.length === 0 && (
        <p className="rounded-xl border border-line bg-white p-8 text-center text-sm text-ink-soft">
          {incidents.length === 0
            ? "No incident records have been published yet. The archive will populate once records are added."
            : "No incidents match the current filters."}
        </p>
      )}

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
          <button
            onClick={() => setPage(safePage - 1)}
            disabled={safePage <= 1}
            className="rounded-md border border-line bg-white px-3 py-1.5 disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-ink-soft">
            Page {safePage} of {totalPages}
          </span>
          <button
            onClick={() => setPage(safePage + 1)}
            disabled={safePage >= totalPages}
            className="rounded-md border border-line bg-white px-3 py-1.5 disabled:opacity-40"
          >
            Next →
          </button>
        </nav>
      )}
    </div>
  );
}

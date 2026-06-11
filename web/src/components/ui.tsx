import Link from "next/link";
import type { ReactNode } from "react";

export function Card({
  title,
  subtitle,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-line bg-white p-5 shadow-sm ${className}`}>
      {title && (
        <header className="mb-4">
          <h2 className="font-semibold">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
        </header>
      )}
      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail?: string;
  accent?: "up" | "down" | "neutral";
}) {
  const accentColor =
    accent === "up" ? "#b4452f" : accent === "down" ? "#2f7d4f" : "var(--color-ink-soft)";
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="mt-1.5 text-3xl font-semibold tabular-nums">{value}</p>
      {detail && (
        <p className="mt-1 text-sm" style={{ color: accentColor }}>
          {detail}
        </p>
      )}
    </div>
  );
}

export function ArchiveNotice() {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <strong>Public archive.</strong> This site publishes structured records of{" "}
      <em>media-reported</em> incidents only — never true incidence rates. Automated news
      monitoring and AI classification are planned; the archive will grow as that pipeline is
      enabled. See{" "}
      <Link href="/methodology" className="underline underline-offset-2 font-medium">
        methodology &amp; limitations
      </Link>
      .
    </div>
  );
}

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
      {description && <p className="mt-2 max-w-3xl text-ink-soft">{description}</p>}
    </header>
  );
}

export function CategoryBadge({ label, color }: { label: string; color: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ background: `${color}1a`, color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

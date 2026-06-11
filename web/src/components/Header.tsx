"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/incidents", label: "Incident Explorer" },
  { href: "/trends", label: "Trends" },
  { href: "/data", label: "Data Access" },
  { href: "/methodology", label: "Methodology" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white font-bold"
              style={{ background: "var(--color-teal-deep)" }}
            >
              TT
            </span>
            <span className="leading-tight min-w-0">
              <span className="block font-semibold truncate">Child Safety Incident Monitor</span>
              <span className="block text-xs text-ink-soft truncate">Trinidad &amp; Tobago · media-reported incidents</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm transition-colors ${
                  isActive(item.href)
                    ? "bg-teal-deep/10 font-semibold text-teal-deep"
                    : "text-ink-soft hover:bg-paper hover:text-ink"
                }`}
                style={isActive(item.href) ? { color: "var(--color-teal-deep)", background: "rgba(14,94,99,0.08)" } : undefined}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/get-help"
              className="ml-2 rounded-md px-3 py-2 text-sm font-semibold text-white"
              style={{ background: "var(--color-teal-deep)" }}
            >
              Get Help
            </Link>
          </nav>

          <button
            className="md:hidden rounded-md border border-line p-2"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
              ) : (
                <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>

        {open && (
          <nav className="md:hidden border-t border-line py-2 flex flex-col">
            {[...NAV, { href: "/get-help", label: "Get Help" }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-md px-3 py-2.5 text-sm ${
                  isActive(item.href) ? "font-semibold" : "text-ink-soft"
                }`}
                style={isActive(item.href) ? { color: "var(--color-teal-deep)" } : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

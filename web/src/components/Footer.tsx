import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 md:grid-cols-3 text-sm">
        <div>
          <p className="font-semibold mb-2">About this monitor</p>
          <p className="text-ink-soft leading-relaxed">
            An independent archive of <em>media-reported</em> crimes and adverse events affecting
            children in Trinidad and Tobago. Figures reflect news coverage, not true incidence
            rates. No identifying information about child victims is ever stored or displayed.
          </p>
        </div>
        <div>
          <p className="font-semibold mb-2">Get help now</p>
          <ul className="space-y-1.5 text-ink-soft">
            <li>
              Emergency (TTPS): <strong className="text-ink">999</strong>
            </li>
            <li>
              Children&apos;s Authority hotline: <strong className="text-ink">996</strong> /{" "}
              <strong className="text-ink">800-2014</strong>
            </li>
            <li>
              ChildLine: <strong className="text-ink">800-4321</strong> / <strong className="text-ink">131</strong>
            </li>
            <li>
              <Link href="/get-help" className="underline underline-offset-2" style={{ color: "var(--color-teal-deep)" }}>
                All support resources →
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold mb-2">Site</p>
          <ul className="space-y-1.5 text-ink-soft">
            <li><Link href="/methodology" className="hover:underline">Methodology &amp; limitations</Link></li>
            <li><Link href="/data" className="hover:underline">Data access &amp; exports</Link></li>
            <li><Link href="/incidents" className="hover:underline">Incident explorer</Link></li>
            <li><Link href="/methodology#corrections" className="hover:underline">Corrections &amp; takedown requests</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-ink-soft flex flex-wrap gap-x-6 gap-y-1 justify-between">
          <span>© {new Date().getFullYear()} Child Safety Incident Monitor.</span>
          <span>Source excerpts are limited to headlines and links under fair-use principles.</span>
        </div>
      </div>
    </footer>
  );
}

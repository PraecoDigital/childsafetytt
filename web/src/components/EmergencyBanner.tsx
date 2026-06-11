export function EmergencyBanner() {
  return (
    <div className="bg-ink text-white text-xs sm:text-sm" style={{ background: "#13202e" }}>
      <div className="mx-auto max-w-6xl px-4 py-1.5 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-center">
        <span>
          <strong>If a child is in immediate danger, call 999.</strong>
        </span>
        <span className="text-white/80">
          Children&apos;s Authority hotline: <strong className="text-white">996</strong> or{" "}
          <strong className="text-white">800-2014</strong>
        </span>
      </div>
    </div>
  );
}

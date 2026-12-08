/** Waiting states in the station style: a signboard label over an indicator track with a moving block. */
export function Loader({ label = "Reading the chain", note }: { label?: string; note?: string }) {
  return (
    <div role="status" aria-live="polite" className="border-2 border-ink bg-white p-5">
      <span className="sign text-2xl">{label}</span>
      <div className="track mt-3" aria-hidden="true" />
      {note && <p className="mt-3 font-mono text-xs">{note}</p>}
    </div>
  );
}

/** Small spinner for busy buttons; inherits the text colour. */
export function Spinner() {
  return <span className="spin" aria-hidden="true" />;
}

/** Placeholder rows shaped like the fare chart, shown while stalls load. */
export function FareChartSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="bg-ink p-4" aria-hidden="true">
      <div className="mb-3 h-3 w-1/3 bg-zinc-700" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-t border-zinc-800 py-4">
          <span className="h-4 w-5 bg-board/70" />
          <span className="pulse h-4 grow bg-zinc-700" style={{ animationDelay: `${i * 90}ms` }} />
          <span className="h-4 w-24 bg-zinc-700" />
          <span className="h-2 w-32 bg-zinc-700" />
        </div>
      ))}
    </div>
  );
}

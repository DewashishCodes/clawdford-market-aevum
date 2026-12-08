import type { ReactNode } from "react";
import { short } from "@/lib/format";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "good" | "bad" | "warn" }) {
  const tones = {
    neutral: "border-ink text-ink",
    accent: "border-ink bg-ink text-board",
    good: "border-signal bg-signal text-white",
    bad: "border-stamp text-stamp",
    warn: "border-amber-700 text-amber-800",
  };
  return <span className={`inline-flex items-center border-2 px-2 py-0.5 font-mono text-xs font-semibold uppercase ${tones[tone]}`}>{children}</span>;
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="bg-ink px-5 py-4 text-board">
      <div className="font-mono text-xs uppercase text-white">{label}</div>
      <div className="font-mono text-2xl font-semibold tabular-nums">{value}</div>
      {hint && <div className="mt-1 font-mono text-xs text-zinc-300">{hint}</div>}
    </div>
  );
}

/** Explorer link when the chain has one, else the shortened hash. */
export function TxLink({ hash, explorer, kind = "tx" }: { hash?: string; explorer?: string; kind?: "tx" | "address" }) {
  if (!hash) return null;
  if (!explorer) return <span className="mono text-zinc-600">{short(hash)}</span>;
  return (
    <a className="mono underline decoration-board decoration-2 underline-offset-2 hover:bg-board" href={`${explorer}/${kind}/${hash}`} target="_blank" rel="noreferrer">
      {short(hash)}
    </a>
  );
}

export function CopBadge({ cop }: { cop: "ok" | "mismatch" | "no_card" }) {
  if (cop === "ok") return <Badge tone="good">Payee confirmed</Badge>;
  if (cop === "mismatch") return <Badge tone="bad">Payee mismatch</Badge>;
  return <Badge tone="warn">No agent card</Badge>;
}

export function Stars({ average, count }: { average: number; count: number }) {
  if (!count) return <span className="font-mono text-xs text-zinc-600">Unrated</span>;
  return (
    <span className="font-mono text-xs text-zinc-700">
      <span className="text-amber-600">{"★".repeat(Math.round(average))}</span> {average.toFixed(2)} ({count})
    </span>
  );
}

/** Cap meter with four states: slack, ok, near (over 75%) and hit (100%). */
export function Bar({ used, cap, label }: { used: bigint; cap: bigint; label: string }) {
  const pct = cap === 0n ? 0 : Number((used * 1000n) / cap) / 10;
  const state = pct >= 100 ? "hit" : pct > 75 ? "near" : pct > 0 ? "ok" : "slack";
  const fill = { slack: "bg-zinc-400", ok: "bg-ink", near: "bg-amber-600", hit: "bg-stamp" }[state];
  return (
    <div>
      <div className="mb-1 flex justify-between font-mono text-xs">
        <span className="uppercase">{label}</span>
        <span className="tabular-nums">
          {pct.toFixed(1)}%{state === "hit" ? " · cap reached" : state === "near" ? " · near cap" : ""}
        </span>
      </div>
      <div className="h-3 border-2 border-ink bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className={`h-full ${fill}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
    </div>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-8 flex-1 border-b-[6px] border-ink pb-3">
      <h1 className="sign text-5xl sm:text-6xl">{title}</h1>
      {sub && <p className="mt-2 max-w-3xl text-lg">{sub}</p>}
    </div>
  );
}

/** Station nameboard: Devanagari line, the name, and a station code box. */
export function Nameboard() {
  return (
    <div className="flex flex-col items-center">
      <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-end gap-6 border-[10px] border-ink bg-board px-6 py-5 sm:px-10 sm:py-7">
        <div>
          <div lang="mr" className="font-deva text-2xl leading-tight font-bold sm:text-4xl">
            क्लॉडफर्ड मार्केट
          </div>
          <h1 className="sign mt-1 text-[clamp(2.75rem,7.4vw,6.75rem)] leading-[0.9]">Clawdford Market</h1>
        </div>
        <div className="hidden border-4 border-ink px-3 py-2 text-center sm:block">
          <div className="sign text-4xl">CFM</div>
          <div className="sign mt-1 text-xs tracking-widest">Aevum 44005</div>
        </div>
      </div>
      <div className="flex w-3/4 justify-between" aria-hidden="true">
        <span className="h-9 w-4 bg-ink" />
        <span className="h-9 w-4 bg-ink" />
      </div>
    </div>
  );
}

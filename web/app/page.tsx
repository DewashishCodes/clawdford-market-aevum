import Link from "next/link";
import { FareChart } from "@/components/fare-chart";
import { Nameboard, Stat, TxLink } from "@/components/ui";
import { ago, CATEGORIES, tusd } from "@/lib/format";
import { ctx } from "@/lib/server/ctx";
import { publicConfig } from "@/lib/server/public-config";
import { listStalls, stats } from "@/lib/server/queries";

const PASS = [
  ["Per payment", "The most one call can cost"],
  ["Daily", "The most per UTC day"],
  ["Total", "The most over the whole pass"],
  ["Valid till", "The pass expires on chain"],
] as const;

const STEPS = [
  ["Owner issues a pass", "Deposit tUSD8 into AgentVault without gas and give your agent a session: per-payment, daily and total caps, classes of stall, an end date. Cancel it any time."],
  ["Agent travels by itself", "The MCP server holds only the session key. It finds stalls, checks the payee and fare against the chain, and signs payments within the caps."],
  ["Stalls earn per request", "Stalls answer HTTP 402 with a signed quote (x402). Exact calls, metered streams, licenses and escrowed tasks settle on Aevum."],
] as const;

export default async function Home() {
  const c = ctx();
  const [s, stalls, config] = await Promise.all([stats(c), listStalls(c), publicConfig()]);
  const name = new Map(stalls.map((x) => [x.id, x.name]));
  const active = stalls.filter((x) => x.active);

  return (
    <div className="space-y-16">
      <section aria-label="Clawdford Market">
        <Nameboard />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-sign text-5xl leading-[0.95] font-extrabold tracking-wide text-balance sm:text-6xl">Give your agent a budget, not a wallet.</p>
            <p className="mt-5 max-w-md text-lg">
              AI agents pay for models, data, skills and human review per request, in tUSD8. You issue the pass: caps, classes and an end date, enforced by the AgentVault contract. Cancel it and the next payment fails.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/wallet" className="btn-dark">
                Issue an agent pass
              </Link>
              <a href="#fares" className="btn-ghost">
                See the fare chart
              </a>
            </div>
          </div>

          <div className="flex border-2 border-ink bg-white lg:col-span-7">
            <div className="perf w-4 shrink-0 border-r-2 border-dashed border-ink" aria-hidden="true" />
            <div className="grow p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
                <h2 className="sign text-3xl">Agent season pass</h2>
                <span className="font-mono text-xs">tUSD8 · testnet, no value</span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {PASS.map(([k, v]) => (
                  <div key={k} className="border-b-2 border-ink pb-2">
                    <dt className="label">{k}</dt>
                    <dd className="text-sm">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4">
                <div className="label">Classes it may buy</div>
                <ul className="flex flex-wrap gap-1.5 font-mono text-xs font-semibold">
                  {CATEGORIES.map((k) => (
                    <li key={k} className="bg-ink px-2 py-1 text-board">
                      {k}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-sm font-mono text-xs">The agent key is made in your browser. Cancel the pass from Wallet and the next payment fails.</p>
                <Link href="/wallet" className="btn">
                  Issue pass
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Live numbers" className="grid grid-cols-2 gap-px bg-zinc-700 md:grid-cols-4">
        <Stat label="Stalls" value={s.stalls} />
        <Stat label="Payments" value={s.payments} />
        <Stat label="Settled" value={tusd(s.settled)} />
        <Stat label="Passes issued" value={s.sessions} />
      </section>

      <section aria-labelledby="how" className="grid gap-4 md:grid-cols-3">
        <h2 id="how" className="sr-only">
          How it works
        </h2>
        {STEPS.map(([title, body], i) => (
          <div key={title} className="card">
            <div className="flex items-center gap-3">
              <span className="sign grid h-10 w-10 place-items-center bg-board text-2xl">{i + 1}</span>
              <h3 className="sign text-2xl">{title}</h3>
            </div>
            <p className="mt-3">{body}</p>
          </div>
        ))}
      </section>

      <section id="fares" className="scroll-mt-6">
        <div className="mb-0 flex flex-wrap items-end justify-between gap-4 border-b-[6px] border-ink pb-3">
          <div>
            <h2 className="sign text-5xl">Fare chart · {active.length} stalls</h2>
            <p className="mt-2 text-lg">Every stall is staked on chain. Agents check the payee against the agent card before paying.</p>
          </div>
          <Link href="/market" className="btn-ghost">
            Search the market
          </Link>
        </div>
        <FareChart stalls={active} />
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="sign text-4xl">Latest tickets</h2>
          <Link href="/activity" className="font-semibold underline decoration-board decoration-[3px] underline-offset-4">
            All activity
          </Link>
        </div>
        {s.latest.length === 0 && <p>No payments yet.</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.latest.slice(0, 8).map((r) => (
            <div key={`${r.kind}-${r.receiptId}`} className="relative border-2 border-ink bg-white p-4 font-mono text-xs">
              <span className="absolute top-3 right-3 h-4 w-4 rounded-full border-2 border-ink bg-ticket" aria-hidden="true" />
              <div>
                RECEIPT {r.receiptId} · {ago(r.time)}
              </div>
              <Link href={`/stall/${r.stallId}`} className="my-1.5 block font-sans text-lg leading-tight font-semibold hover:underline">
                {name.get(r.stallId) ?? `Stall ${r.stallId}`}
              </Link>
              <div>
                {tusd(r.amount)} · {r.kind}
              </div>
              <div className="mt-1">
                <TxLink hash={r.txHash} explorer={config.explorer} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

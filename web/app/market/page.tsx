import { parseUnits } from "viem";
import { FareChart } from "@/components/fare-chart";
import { PageTitle } from "@/components/ui";
import { CATEGORIES, MODES } from "@/lib/format";
import { ctx } from "@/lib/server/ctx";
import { listStalls } from "@/lib/server/queries";

type Search = Promise<{ q?: string; category?: string; mode?: string; maxPrice?: string }>;

export default async function Market({ searchParams }: { searchParams: Search }) {
  const f = await searchParams;
  let max: bigint | undefined;
  try {
    max = f.maxPrice ? parseUnits(f.maxPrice, 6) : undefined;
  } catch {
    max = undefined;
  }
  const words = (f.q ?? "").toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const stalls = (await listStalls(ctx())).filter(
    (s) =>
      s.active &&
      (!f.category || s.category === f.category) &&
      (!f.mode || s.mode === f.mode) &&
      (max === undefined || BigInt(s.unitPrice) <= max) &&
      words.every((w) => `${s.name} ${s.description ?? ""} ${s.category} ${s.unit}`.toLowerCase().includes(w)),
  );

  return (
    <div>
      <PageTitle title="Fare chart" sub="Every stall is staked on chain. Agents check the payee against the agent card before paying." />
      <form className="mb-6 grid gap-3 border-2 border-ink bg-white p-4 sm:grid-cols-6" method="get">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="q">Search</label>
          <input className="input" id="q" name="q" defaultValue={f.q} placeholder="case law, chat, dataset" />
        </div>
        <div>
          <label className="label" htmlFor="category">Class</label>
          <select className="input" id="category" name="category" defaultValue={f.category ?? ""}>
            <option value="">Any</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="mode">Mode</label>
          <select className="input" id="mode" name="mode" defaultValue={f.mode ?? ""}>
            <option value="">Any</option>
            {MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="maxPrice">Max fare</label>
          <input className="input" id="maxPrice" name="maxPrice" defaultValue={f.maxPrice} placeholder="0.01" inputMode="decimal" />
        </div>
        <div className="flex items-end">
          <button className="btn w-full">Filter</button>
        </div>
      </form>

      {stalls.length === 0 ? <p className="text-lg">No stalls match.</p> : <FareChart stalls={stalls} />}
    </div>
  );
}

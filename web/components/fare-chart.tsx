import Link from "next/link";
import { tusd } from "@/lib/format";
import { Stars } from "./ui";

type Row = {
  id: string;
  name: string;
  description?: string;
  category: string;
  mode: string;
  unitPrice: string;
  unit: string;
  cop: "ok" | "mismatch" | "no_card";
  rating: { average: number; count: number };
};

/** Width on one shared log scale, 0.0001 to 1 tUSD8, so every fare reads against the same ruler. */
const scale = (units: string) => {
  const p = Number(units) / 1e6;
  if (p <= 0) return 0;
  return Math.max(2, Math.min(100, ((Math.log10(p) + 4) / 4) * 100));
};

const PAYEE = {
  ok: <span className="bg-signal px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-white">CONFIRMED</span>,
  mismatch: <span className="border-2 border-[#e0574f] px-1.5 py-px text-xs font-semibold whitespace-nowrap text-[#ff8a82]">PAYEE MISMATCH</span>,
  no_card: <span className="border-2 border-zinc-500 px-1.5 py-px text-xs font-semibold whitespace-nowrap text-zinc-300">NO AGENT CARD</span>,
};

export function FareChart({ stalls }: { stalls: Row[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse bg-ink font-mono text-sm text-white">
        <thead>
          <tr className="text-left text-xs text-board">
            <th className="px-4 py-3 font-semibold">NO.</th>
            <th className="font-semibold">STALL</th>
            <th className="font-semibold">CLASS</th>
            <th className="font-semibold">MODE</th>
            <th className="pr-4 text-right font-semibold">FARE</th>
            <th className="w-36 font-semibold">ON ONE SCALE</th>
            <th className="pr-4 font-semibold">PAYEE</th>
          </tr>
        </thead>
        <tbody>
          {stalls.map((s) => (
            <tr key={s.id} className="border-t border-zinc-700 transition-colors hover:bg-zinc-900">
              <td className="px-4 py-3 align-top font-semibold text-board">{s.id}</td>
              <td className="py-3 pr-4 align-top">
                <Link href={`/stall/${s.id}`} className="font-sans text-lg font-semibold hover:text-board hover:underline">
                  {s.name}
                </Link>
                {s.description && <div className="font-sans text-sm text-zinc-300">{s.description}</div>}
                <div className="mt-1 [&_*]:!text-zinc-300">
                  <Stars {...s.rating} />
                </div>
              </td>
              <td className="py-3 pr-3 align-top">{s.category}</td>
              <td className="py-3 pr-3 align-top">{s.mode}</td>
              <td className="py-3 pr-4 text-right align-top font-semibold whitespace-nowrap text-board">
                {tusd(s.unitPrice).replace(" tUSD8", "")} <span className="font-normal text-zinc-300">/ {s.unit}</span>
              </td>
              <td className="py-3 pr-4 align-top">
                <div className="mt-1.5 h-2 bg-zinc-700" title={tusd(s.unitPrice)}>
                  <div className="h-2 bg-board" style={{ width: `${scale(s.unitPrice)}%` }} />
                </div>
              </td>
              <td className="py-3 pr-4 align-top">{PAYEE[s.cop]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 font-mono text-xs text-zinc-700">Fares in tUSD8. The bar puts every fare on one log scale from 0.0001 to 1.</p>
    </div>
  );
}

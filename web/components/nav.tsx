"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { short } from "@/lib/format";
import { errorText, useWallet } from "@/lib/wallet";

const LINKS = [
  ["/market", "Market"],
  ["/wallet", "Wallet"],
  ["/sell", "Sell"],
  ["/tasks", "Tasks"],
  ["/activity", "Activity"],
] as const;

export function Nav() {
  const path = usePathname();
  const w = useWallet();
  const [error, setError] = useState<string>();
  const run = (f: () => Promise<void>) => () => f().then(() => setError(undefined), (e) => setError(errorText(e)));

  return (
    <header className="border-b-[6px] border-board bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="sign text-2xl text-board">
          Clawdford Market
        </Link>
        <nav className="flex flex-wrap gap-x-5 gap-y-1">
          {LINKS.map(([href, label]) => {
            const on = path.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`sign py-1 text-lg ${on ? "text-board underline decoration-[3px] underline-offset-[6px]" : "text-white hover:text-board"}`}>
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {w.isDev && <span className="border-2 border-board px-2 py-0.5 font-mono text-xs text-board">dev wallet</span>}
          {!w.isDev && (
            <button className="sign min-h-11 border-2 border-white/60 px-3 text-base text-white hover:border-board hover:text-board" onClick={run(w.addChain)}>
              Add Aevum to wallet
            </button>
          )}
          {w.account ? (
            <span className={`min-h-11 content-center border-2 px-3 font-mono text-xs ${w.wrongChain ? "border-red-400 text-red-300" : "border-board text-board"}`} title={w.account}>
              {w.wrongChain ? "Wrong network" : short(w.account)}
            </span>
          ) : (
            <button className="btn !border-board" onClick={run(w.connect)}>
              Connect wallet
            </button>
          )}
        </div>
      </div>
      {error && <div className="mx-auto max-w-6xl px-4 pb-2 text-sm text-red-300 sm:px-6">{error}</div>}
    </header>
  );
}

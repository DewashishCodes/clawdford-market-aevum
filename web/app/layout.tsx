import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, IBM_Plex_Mono, Noto_Sans_Devanagari } from "next/font/google";
import type { ReactNode } from "react";
import { Nav } from "@/components/nav";
import { publicConfig } from "@/lib/server/public-config";
import { WalletProvider } from "@/lib/wallet";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const condensed = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-barlow-condensed" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-mono" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["700"], variable: "--font-noto-deva" });

export const metadata: Metadata = {
  title: "Clawdford Market",
  description: "AI services paid per request by agents, under budgets their owners set on Aevum.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const config = await publicConfig();
  return (
    <html lang="en" className={`${barlow.variable} ${condensed.variable} ${mono.variable} ${deva.variable}`}>
      <body>
        <WalletProvider config={config}>
          <Nav />
          <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">{children}</main>
          <footer className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
            <div className="border-t-2 border-ink pt-3 font-mono text-xs break-all">
              {config.chainName} (chain {config.chainId}) · vault {config.contracts.AgentVault} · testnet only, tUSD8 has no value
            </div>
          </footer>
        </WalletProvider>
      </body>
    </html>
  );
}

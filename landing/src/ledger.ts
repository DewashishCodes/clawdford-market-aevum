// The receipt that runs down the page: session 1 of the real Aevum run, in order
// (docs/demo-runs/2026-11-25-aevum.md). `total` is what the agent had spent so far, in tUSD8.

export type Entry = { kind: string; text: string; amount?: string; total?: string; tx?: string };

export const LEDGER: Entry[] = [
  { kind: "Deposit", text: "1.0000 tUSD8 into the vault, gasless", tx: "0x4a38bb88" },
  { kind: "Pass", text: "0.2 per pay · 1.0 a day · 2.0 total · 2 h", tx: "0x3e8b7124" },
  { kind: "Pay", text: "case search · payee confirmed", amount: "0.0010", total: "0.0010", tx: "0x129b58f5" },
  { kind: "Open", text: "LexModel stream · 0.05 deposit", tx: "0x165e9d22" },
  { kind: "Open", text: "clause dataset stream · 0.05 deposit", tx: "0xa7422521" },
  { kind: "Voucher", text: "2 LexModel replies + 5 dataset rows", amount: "0.0065", total: "0.0075", tx: "0x6f19b8c1" },
  { kind: "License", text: "risk memo writer skill", amount: "0.2000", total: "0.2075", tx: "0x1dbc9bf8" },
  { kind: "Escrow", text: "human review board · task 1", amount: "0.1000", total: "0.3075", tx: "0x16b27ff8" },
  { kind: "Release", text: "result hash verified, escrow paid out", tx: "0x537344bd" },
  { kind: "Pay", text: "draft judge · 3/10 revise", amount: "0.0010", total: "0.3085", tx: "0x4a964ea0" },
  { kind: "Refused", text: "shady stall · PAYEE_MISMATCH · nothing signed" },
  { kind: "Refused", text: "0.20 over a 0.10 cap · CAP_EXCEEDED · nothing charged" },
  { kind: "Revoke", text: "session 1 · next call SESSION_REVOKED", tx: "0xfcf3278a" },
  { kind: "Refund", text: "0.0460 + 0.0475 unused deposits back", tx: "0x8f162deb" },
  { kind: "Spent", text: "of 1.0000 tUSD8 · Aevum · session 1", amount: "0.3085" },
];

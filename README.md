<p align="center">
  <img src="docs/assets/banner.png" alt="Clawdford Market station nameboard: AI agents buy AI services per request in tUSD8, on a budget they can never exceed. Modes: exact, stream, task, license." width="100%">
</p>

<p align="center">
  <a href="https://explorer-test.qday.info/address/0x88f4CceafDF6c90664117CC8E0A3bB3C4C275BBE"><img alt="Live on QDay Aevum testnet" src="https://img.shields.io/badge/live%20on-Aevum%2044005-f6c700?style=flat-square&labelColor=111111"></a>
  <a href="https://www.npmjs.com/package/@clawdford/mcp"><img alt="npm @clawdford/mcp" src="https://img.shields.io/npm/v/@clawdford/mcp?style=flat-square&label=npx%20%40clawdford%2Fmcp&color=f6c700&labelColor=111111"></a>
  <img alt="Contract coverage" src="https://img.shields.io/badge/contract%20coverage-99.4%25%20lines-1f7a3d?style=flat-square&labelColor=111111">
  <img alt="x402 v2" src="https://img.shields.io/badge/x402-v2-f6c700?style=flat-square&labelColor=111111">
  <img alt="Track" src="https://img.shields.io/badge/track-Native%20AI%20Assistants-f2f3f1?style=flat-square&labelColor=111111">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-f2f3f1?style=flat-square&labelColor=111111"></a>
</p>

<p align="center">
  <b>Any AI agent can buy any AI service, paid per request in tUSD8, with an owner-set budget it can never exceed.</b><br>
  Built for the <b>Aevum Builder Challenge #1 (QDay)</b>, track <b>Native AI Assistants</b>.
</p>

<p align="center">
  <a href="https://youtu.be/j8J37zrDX8c">Demo video</a> ·
  <a href="#for-judges">For judges</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#the-safety-model">Safety</a> ·
  <a href="#proven-on-aevum">Proven on Aevum</a> ·
  <a href="#try-it">Try it</a> ·
  <a href="docs/PRD.md">PRD</a>
</p>

---

Named after Crawford Market in Mumbai: one roof, hundreds of stalls, open prices. Here the stalls sell AI services (models, datasets, skills, human review), the shoppers are AI agents, and every agent carries a **season pass**: an on-chain session with fare limits, allowed classes and a "valid till" date, which its owner can cancel at any moment.

<p align="center">
  <img src="docs/assets/home.png" alt="Home page of the web app on Aevum: the Clawdford Market nameboard, 'Give your agent a budget, not a wallet', the agent season pass with per-payment, daily and total caps, live numbers (8 stalls, 8 payments, 0.3095 tUSD8 settled, 2 passes issued) and the three steps." width="90%">
</p>

## For judges

<p align="center">
  <a href="https://youtu.be/j8J37zrDX8c"><img src="docs/assets/demo-thumbnail.jpg" alt="Watch the demo video on YouTube: Clawdford Market, a budget, not a wallet. 4 min 26 s." width="80%"></a><br>
  <sub>Watch the 4 min demo on YouTube</sub>
</p>

| What | Where |
|---|---|
| Demo video (4 min 26 s) | [youtu.be/j8J37zrDX8c](https://youtu.be/j8J37zrDX8c) |
| Landing page | [clawdford-market.pages.dev](https://clawdford-market.pages.dev) |
| Every workflow run on Aevum with real tUSD8, with explorer links | [docs/demo-runs/2026-11-25-aevum.md](docs/demo-runs/2026-11-25-aevum.md) |
| A headless Claude Code agent shopping six stalls from one prompt | [docs/demo-runs/2026-11-25-fork.md](docs/demo-runs/2026-11-25-fork.md) |
| The one function that keeps agents in budget | [`_charge` in `contracts/src/vault/VaultBase.sol`](contracts/src/vault/VaultBase.sol) |
| Deployed contracts (Aevum, chain 44005) | [table below](#deployed-on-aevum-testnet-chain-44005), [`deployments/44005.json`](deployments/44005.json) |
| MCP server on npm, works with any MCP client | [`@clawdford/mcp`](https://www.npmjs.com/package/@clawdford/mcp) (`npx -y @clawdford/mcp`) |
| Claude Code plugin | [`claude-plugin/`](claude-plugin/) |
| Why things are the way they are | [docs/DECISIONS.md](docs/DECISIONS.md) (D1 to D25) |

**Judging criteria at a glance**

| Criterion | What to look at |
|---|---|
| Innovation | Four payment modes (exact, stream, task, license) behind one session wallet; an MCP agent that shops on its own; Confirmation of Payee for agent payments |
| UX and presentation | Owner console with live cap meters and Revoke; one-prompt agent demo; the Season Pass web app |
| Technical quality and platform integration | tUSD8 permit and EIP-3009, x402 v2 headers, Shanghai-safe bytecode checked in CI, legacy txs, chunked `eth_getLogs`, fork tests against the real tUSD8 |
| Real-world utility | Sellers earn per request from agents; owners give agents budgets, not wallets |
| Safety, trust and controls | On-chain caps, expiry, categories, allowlist, revoke, seller-signed quotes, payee checks, escrow with disputes, stake and slashing, invariant tests |
| Documentation | This README, [PRD](docs/PRD.md), [phases](docs/PHASES.md), [decisions](docs/DECISIONS.md), [QDay notes](docs/QDAY_NOTES.md), [run records](docs/demo-runs/) |

## The problem

- **Agents can't sign up.** They can't pass KYC or hold a card, so every paid API still needs a human to create an account and paste a key.
- **A wallet is a liability.** Giving an agent a funded private key means a leaked key, a retry loop or a prompt injection can drain it.
- **Sellers have no checkout an agent can use,** and tiny per-call payments die on fees and gas.

## How it works

```mermaid
flowchart LR
    O["👤 Owner"] -- "1 deposit tUSD8<br/>2 grant a season pass" --> V[("AgentVault<br/>on Aevum")]
    A["🤖 Agent<br/>(Claude Code, Codex)"] -- "3 asks for a service" --> S["🏪 Stall"]
    S -- "4 402 Payment Required<br/>+ seller-signed quote" --> A
    A -- "5 signs a payment intent<br/>with its session key" --> F["⛽ Facilitator<br/>(pays gas)"]
    F -- "6 payExact" --> V
    V -- "7 checks every cap,<br/>pays payee minus fee" --> S
    S -- "8 the service" --> A
    O -. "Revoke, any time" .-> V
```

1. **The owner** deposits tUSD8 into the `AgentVault` (gasless with an EIP-3009 signature) and creates a **session** for an agent: per-payment cap, daily cap, total cap, expiry, allowed categories and an optional stall allowlist.
2. **The agent** only ever holds the session key. It can sign payments, but it cannot move funds, change its caps or pay a stall the session does not allow.
3. **A stall** answers `402 Payment Required` with an x402 v2 header carrying a quote signed by the seller. The agent checks that the payee in the quote matches the payee registered on chain and in the seller's agent card (Confirmation of Payee), then signs an intent bound to that quote.
4. **The facilitator** submits the pair and pays the gas. The vault checks both signatures and every session rule in one function, `_charge`, then pays the payee minus a 3% fee and writes a receipt.
5. **The owner can revoke** the session at any moment. The next payment fails on chain, open channels enter a close window and the unused deposits return to the owner.

### Four payment modes, one session

| Mode | For | How it settles |
|---|---|---|
| `exact` | one call, one price (search, a judge, a lookup) | one payment per call against a seller-signed quote |
| `stream` | metered use (tokens, dataset rows) | a payment channel: the agent signs cumulative vouchers per call, the seller claims in batches, the rest is refunded on close |
| `task` | jobs that take time (batch embeddings, human review) | escrow until the result hash is approved; disputes go to an arbiter; auto-release after the review window; refund if the seller misses the deadline |
| `license` | buy once, keep (a Claude skill) | one payment that records `licenses[owner][stall]` on chain |

Every mode goes through the same `_charge`, so the caps hold no matter how the agent pays.

## Architecture

```mermaid
flowchart TB
    subgraph Clients["Agents"]
        CC["Claude Code<br/>+ clawdford plugin"]
        CX["Codex, Cursor,<br/>any MCP client"]
    end

    subgraph AgentSide["mcp package, npx clawdford/mcp"]
        MCP["MCP server, stdio<br/>holds the session key only<br/>10 tools"]
        BUY["packages/sdk buyer<br/>payingFetch + guards"]
    end

    subgraph Sellers["services/sellers"]
        SELL["8 demo stalls<br/>seller SDK paid middleware"]
        SETTLE["settler: claims vouchers,<br/>submits task results"]
        LLM["any OpenAI-compatible LLM<br/>Groq or Ollama"]
    end

    FAC["Facilitator<br/>verify, settle, claim, close,<br/>approve, deposit, activity<br/>pays gas, SQLite rails"]

    subgraph Chain["QDay Aevum testnet, chain 44005"]
        VAULT["AgentVault<br/>balances, sessions, _charge<br/>channels, escrow, licenses"]
        STALLS["StallRegistry<br/>stakes, slashing"]
        ID["IdentityRegistry<br/>agent cards"]
        REP["ReputationRegistry<br/>one rating per receipt"]
        TUSD["tUSD8"]
    end

    WEB["Web app, Next.js<br/>market, owner console,<br/>sell, tasks, activity"]
    OWNER["Owner<br/>MetaMask"]
    META[("Static catalog<br/>and agent cards")]

    CC --> MCP
    CX --> MCP
    MCP --> BUY
    BUY -- "HTTP + x402 v2 headers" --> SELL
    SELL --> LLM
    BUY -- "intents, vouchers" --> FAC
    SELL -- "verify, settle" --> FAC
    SETTLE --> FAC
    FAC -- "legacy txs" --> VAULT
    VAULT --- STALLS
    VAULT --- TUSD
    STALLS --- ID
    VAULT --- REP
    OWNER --> WEB
    WEB -- "deposit, sessions, revoke" --> VAULT
    WEB -. "chunked eth_getLogs, polling" .-> VAULT
    ID -. "URI" .-> META
    STALLS -. "metadataURI" .-> META
```

### An `exact` payment, step by step

```mermaid
sequenceDiagram
    autonumber
    participant A as Agent (MCP)
    participant S as Stall
    participant F as Facilitator
    participant V as AgentVault
    A->>S: GET /s/cases?q=indemnity
    S-->>A: 402 + PAYMENT-REQUIRED (quote signed by stall.quoteSigner)
    Note over A: guards: price under BUDGET_PER_CALL,<br/>payee = StallRegistry payee = agent card payee
    A->>S: retry + PAYMENT-SIGNATURE (quote + intent signed by session key)
    S->>F: POST /verify
    F->>V: simulate payExact
    F-->>S: isValid
    S->>F: POST /settle
    F->>V: payExact(quote, quoteSig, intent, intentSig)
    V->>V: _charge: revoked? expired? category? allowlist?<br/>per-payment, daily, total caps? balance?
    V-->>F: Paid(receiptId, ...)
    F-->>S: SettlementResponse (tx hash)
    S-->>A: 200 + result + PAYMENT-RESPONSE
```

A refusal at any step costs nothing: a payee mismatch is caught before the agent signs, and a cap breach fails in simulation before a transaction is sent. The MCP tool returns a readable code (`PAYEE_MISMATCH`, `CAP_EXCEEDED`, `SESSION_REVOKED`) with `charged: "nothing"`.

### A `stream` channel, from open to refund

```mermaid
stateDiagram-v2
    [*] --> Open : openChannel, deposit is charged
    Open --> Open : each call, agent signs a cumulative voucher
    Open --> Open : seller claims vouchers in batches
    Open --> Open : topUp, charged
    Open --> Closing : requestClose by owner or agent, or session revoked
    Closing --> Closing : seller can still claim signed vouchers
    Closing --> Closed : finalizeClose after the 10 minute window
    Closed --> [*] : unused deposit back to the owner
```

## The safety model

Every spend path (`payExact`, `openChannel`, `topUp`, `createTask`) calls one internal function. This is the whole safety story, and the most tested code in the repo.

```mermaid
flowchart LR
    P["payment"] --> R{"revoked?"}
    R -- no --> E{"expired?"}
    E -- no --> SA{"stall active?"}
    SA -- yes --> C{"category<br/>allowed?"}
    C -- yes --> AL{"allowlist<br/>ok?"}
    AL -- yes --> PP{"within<br/>per-payment cap?"}
    PP -- yes --> D{"within daily cap?<br/>UTC day"}
    D -- yes --> T{"within<br/>total cap?"}
    T -- yes --> B{"owner<br/>balance?"}
    B -- yes --> OK["update counters, pay"]
    R -- yes --> X["revert, nothing moves"]
    E -- yes --> X
    SA -- no --> X
    C -- no --> X
    AL -- no --> X
    PP -- no --> X
    D -- no --> X
    T -- no --> X
    B -- no --> X
```

What else stops an agent or a seller from misbehaving:

| Threat | Defence |
|---|---|
| Leaked agent key | The key can only spend within the session's caps, before its expiry, at allowed stalls. The owner revokes it in one transaction. |
| Prompt injection asks the agent to overpay | The per-payment cap is enforced on chain; the MCP also refuses quotes above `BUDGET_PER_CALL` before signing. |
| Seller swaps the payee | Quotes are signed by the stall's registered `quoteSigner`; the vault pays the payee registered for the stall, fixed when a channel or task opens (D8). The agent compares the quote's payee with the on-chain registry and the agent card (Confirmation of Payee). |
| Replay | Quote hashes and intent nonces are single use; both carry deadlines. |
| Seller takes the money and runs | Task escrow releases only on approval, after a review window, or by arbiter ruling; missed deadlines refund the buyer. Sellers stake tUSD8 per stall, which the arbiter can slash. |
| Refund games around caps | Refunds return funds to the owner but never reopen today's cap (D9). |
| Fake reviews | One rating per paid receipt (`ReputationRegistry`). |

## Contracts

| Contract | What it does |
|---|---|
| `AgentVault` | Owner balances (approve, permit, gasless EIP-3009), sessions and `_charge`, exact and license payments (`vault/VaultBase.sol`), stream channels (`vault/VaultChannels.sol`), task escrow with disputes (`vault/VaultTasks.sol`). One deployed contract, about 22.2 KB of the 24,576 limit. |
| `StallRegistry` | Staked service listings with price, mode, category, payee, quote signer and metadata URI; unstake cooldown; arbiter slashing |
| `IdentityRegistry` | Minimal ERC-8004-style seller identity pointing at an agent card |
| `ReputationRegistry` | One rating per paid receipt |
| `MockTUSD8` | Local stand-in for tUSD8 with the same EIP-712 domain, permit and EIP-3009 |

### Deployed on Aevum testnet (chain 44005)

Deploy block 4,018,135, from source commit [`09a27a4`](https://github.com/DewashishCodes/clawdford-market-aevum/tree/09a27a468ea4690161af9d809834bc3663c09ed7). Fee 300 bps. Full record in [`deployments/44005.json`](deployments/44005.json), demo stalls in [`deployments/stalls-44005.json`](deployments/stalls-44005.json).

| Contract | Address |
|---|---|
| `AgentVault` | [`0x88f4CceafDF6c90664117CC8E0A3bB3C4C275BBE`](https://explorer-test.qday.info/address/0x88f4CceafDF6c90664117CC8E0A3bB3C4C275BBE) |
| `StallRegistry` | [`0xfBF14819a42dA717b779b6A900DDA461CDBDAD70`](https://explorer-test.qday.info/address/0xfBF14819a42dA717b779b6A900DDA461CDBDAD70) |
| `IdentityRegistry` | [`0x3580f1d5Bf7eB3A82a043545e748EA5Be8128bf8`](https://explorer-test.qday.info/address/0x3580f1d5Bf7eB3A82a043545e748EA5Be8128bf8) |
| `ReputationRegistry` | [`0xE93A44e253C7d5697f1b4E480f7F54B1A7dfAfC3`](https://explorer-test.qday.info/address/0xE93A44e253C7d5697f1b4E480f7F54B1A7dfAfC3) |
| tUSD8 (QDay token) | [`0x456569838f1d43009A91ebA4263147Afd7233483`](https://explorer-test.qday.info/address/0x456569838f1d43009A91ebA4263147Afd7233483) |

## Off-chain components

| Component | What it is |
|---|---|
| [`packages/x402`](packages/x402) | x402 v2 schemas and header codec (`PAYMENT-REQUIRED`, `PAYMENT-SIGNATURE`, `PAYMENT-RESPONSE`), the vault's EIP-712 types. Our payloads are vault messages inside the standard v2 envelope (D11). |
| [`packages/sdk`](packages/sdk) | Buyer: `payingFetch` with budget and payee guards, channels saved and resumed across restarts. Seller: `paid()` middleware for any stall, and a settler that claims vouchers and submits task results. |
| [`services/facilitator`](services/facilitator) | `/supported`, `/verify`, `/settle`, `/claim`, `/close`, `/approve` (gasless task approval), `/deposit` (gasless EIP-3009 deposit), `/activity` (refusals for the live feed). Simulates before sending; pays all gas, including sellers' claims (D13). |
| [`services/sellers`](services/sellers) | The 8 demo stalls on one server, plus the seed script that registers identities and stakes stalls. |
| [`mcp`](mcp) | The agent's side: a stdio MCP server that holds only the session key. Published as [`@clawdford/mcp`](https://www.npmjs.com/package/@clawdford/mcp), one bundled file with the Aevum deployment built in. |
| [`claude-plugin`](claude-plugin) | Claude Code plugin: the MCP server, a "how to shop" skill and `/clawdford:budget`. The session key is a sensitive option kept in the OS secure store. |
| [`web`](web) | Next.js 15 app: market, stall pages, owner console, seller onboarding with a live 402 check, task board and review queue, live activity feed. Reads the chain with its own indexer. |

### MCP tools

| Tool | Does |
|---|---|
| `market_search` | Lists stalls from the chain with names, usage, prices, ratings, and whether this session may pay them |
| `wallet_status` | Session caps, spend so far, balance left, expiry |
| `call_service` | Calls a stall and pays for it (`exact` or `stream`) |
| `buy_license` | Buys a license stall once |
| `download_skill` | Installs a licensed `SKILL.md` (safe folder names, never overwrites) |
| `create_task` / `get_task` / `approve_task` | Hires a task stall into escrow, verifies the result against the on-chain hash, releases the escrow gaslessly |
| `rate_service` | Rates a paid receipt |
| `close_channels` | Pays the last metered calls and starts refunds of unused deposits |

Every result carries a `budget` block so the agent always knows what it has left.

### Demo stalls

| # | Stall | Mode | Price (tUSD8) | Route |
|---|---|---|---|---|
| 1 | LexModel chat | stream | 0.002 / 1k tokens | `POST /s/lexmodel` |
| 2 | Clause risk dataset | stream | 0.0005 / row | `GET /s/clauses` |
| 3 | Case notes search | exact | 0.001 / query | `GET /s/cases?q=` |
| 4 | Risk memo writer skill | license | 0.2 | `GET /s/risk-memo-skill` |
| 5 | Draft judge | exact | 0.001 / call | `POST /s/judge` |
| 6 | Batch embeddings | task | 0.05 / job | `POST /s/embeddings` |
| 7 | Human review board | task | 0.1 / task | `POST /s/review` (+ reviewer queue) |
| 8 | Shady stall (demo fixture) | exact | quotes 10x, wrong payee | `GET /s/shady` |

## Proven on Aevum

Every PRD workflow ran on the Aevum testnet on Nov 25 with real tUSD8. Highlights (full table with every hash in [the run record](docs/demo-runs/2026-11-25-aevum.md)):

| # | Workflow | Result | Tx |
|---|---|---|---|
| 1 | Gasless deposit | Owner signed EIP-3009, facilitator paid the gas, 1 tUSD8 in | [`0x4a38bb88`](https://explorer-test.qday.info/tx/0x4a38bb882c7c00e6ae56cf4437db6a70e6d98c5796871b504c43e376e32b9511) |
| 1 | Session created | 0.2 per payment, 1.0 a day, 2.0 total, 2 h | [`0x3e8b7124`](https://explorer-test.qday.info/tx/0x3e8b7124366fd16c5fa44901d2df0deafa5dbadf8f10e36367845d02d309329f) |
| 2 | Exact payment | Case search, 0.001 tUSD8, receipt 1 | [`0x129b58f5`](https://explorer-test.qday.info/tx/0x129b58f5c719eb7e83f4db70397b701cfcbba7daec9210ed5fb6cf8aab50df56) |
| 3 | Stream | LexModel channel opened, replies paid by vouchers, claimed | [`0x165e9d22`](https://explorer-test.qday.info/tx/0x165e9d22ccb14b4a99a69288fea15558ba1a21d4f10196a0bfa698e1d3650746) |
| 4 | License | Risk memo writer skill bought and installed | [`0x1dbc9bf8`](https://explorer-test.qday.info/tx/0x1dbc9bf829c168da1509fee5784d48bf56993d3d827ebe95b2f4923480f3018c) |
| 5 | Task | Human review: escrow, reviewer approved, agent verified the hash and released | [`0x537344bd`](https://explorer-test.qday.info/tx/0x537344bdc35317f3c6bb84a93daaf145a6c5e6784c6b5fe3709a1430c267df1c) |
| 6 | Payee refused | Shady stall: agent card names another payee, `PAYEE_MISMATCH`, nothing signed | off chain |
| 6 | Cap refused | 0.2 skill on a 0.1 cap: rejected in simulation, `CAP_EXCEEDED`, nothing charged | off chain |
| 7 | Revoke | Session revoked with two channels open; next call `SESSION_REVOKED` | [`0xfcf3278a`](https://explorer-test.qday.info/tx/0xfcf3278a0bdaa3eb1ac3f3a59012081194400a76f294d69f693baed878f362e1) |
| 7 | Refund | Unused channel deposit back to the owner after the window | [`0x8f162deb`](https://explorer-test.qday.info/tx/0x8f162deb8f8b7c61ca6af77f516b2561b295a95f6520491f78ce2f8822cc39d8) |
| 8 | Seller listing | Identity registered, 8 stalls staked and listed | [`0x7630e9c8`](https://explorer-test.qday.info/tx/0x7630e9c87c1cf95c76679cc72ae21ac297d4dd3adaa4924a7517aa6936aee0a2) |

On a fork of Aevum, headless Claude Code (Sonnet) got one prompt and only these tools. It searched the market, paid six stalls across all four modes, closed its channels and wrote a memo with a cost breakdown: **0.3065 tUSD8 of a 1 tUSD8 budget** ([transcript](docs/demo-runs/2026-11-25-fork.md)).

## Built for Aevum

| Aevum rule | How we follow it |
|---|---|
| Shanghai EVM | OpenZeppelin pinned to v5.1.0, no transient storage; `pnpm check-shanghai` builds and scans the bytecode for Cancun opcodes in CI (D1) |
| Legacy transactions | Every sender (deploy script, facilitator, settler, web wallet) sends type 0 txs |
| Log limits | `getLogsChunked`: 1,000-block chunks, 6 in parallel |
| No websockets | HTTPS polling everywhere |
| tUSD8 | `permit` and EIP-3009 `receiveWithAuthorization` for gasless deposits; fork tests run against the real tUSD8 contract |
| x402 | v2 headers and envelope, CAIP-2 network `eip155:44005` |

## Testing

| Suite | What it covers |
|---|---|
| Contracts (`forge test`) | 107 unit, fuzz and invariant tests. Coverage 99.4% lines, 97.5% branches. Invariants: the vault is always fully backed, stakes are backed, and no session ever goes past its daily or total cap, pays a disallowed category or is charged after revoke. |
| Fork (`AEVUM_FORK=true`) | The vault against the real tUSD8 on a fork of Aevum |
| Facilitator e2e | Pays over HTTP with x402 headers on a fresh anvil deploy |
| SDK e2e | Buyer and seller SDKs, all four modes |
| Sellers e2e | PRD workflows 2 to 6 against the demo stalls |
| MCP e2e | Every tool through a real MCP client, including the shady stall, task approval and revoke |
| Web e2e | The indexer and server queries against a seeded market |

CI runs everything but the fork tests on every push, plus `forge fmt --check`, typecheck, the Shanghai scan, the MCP bundle and the web build.

## Try it

### Shop from Claude Code

```
/plugin marketplace add DewashishCodes/clawdford-market-aevum
/plugin install clawdford@clawdford-market
```

Enter the session key and id from the owner console when asked. Any other MCP client (Codex, Cursor): run `npx -y @clawdford/mcp` with `SESSION_KEY`, `SESSION_ID` and `FACILITATOR_URL` in its env. `market_search` reads the live stalls from Aevum with no facilitator needed; paying needs one (see below). Details in [`mcp/README.md`](mcp/README.md).

### Everything locally, one command

Requirements: Node 20+, pnpm, Foundry.

```sh
pnpm install
cd contracts && forge install && cd ..
pnpm --filter @clawdford/mcp dev-stack
```

This starts a fork of Aevum with the real tUSD8, deploys the contracts, runs the facilitator and the 8 seeded stalls, funds an owner and a session, writes `mcp/dev-mcp.json` for `claude --mcp-config`, and prints the line that starts the web app with a dev wallet (no MetaMask needed). Then ask Claude Code to shop, and watch `/activity`.

### Against Aevum testnet

Keys go in `.env` (see `.env.example`).

```sh
pnpm --filter @clawdford/facilitator start                                        # port 4020, pays gas
pnpm --filter @clawdford/sellers start                                            # port 4030, the 8 stalls
CHAIN_ID=44005 FACILITATOR_URL=http://127.0.0.1:4020 pnpm --filter @clawdford/web dev   # port 3000
```

Connect MetaMask with "Add Aevum to wallet", deposit on `/wallet` and create a session. Owners without a browser wallet can use `pnpm owner deposit | session | revoke | status` from `mcp/`.

The stalls need `SELLER_PRIVATE_KEY`, `REVIEW_TOKEN`, `SELLERS_PUBLIC_URL` and an OpenAI-compatible LLM (`LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`; local Ollama by default). For a fresh deployment, run `pnpm --filter @clawdford/sellers seed` once to register and stake the stalls.

### Checks

```sh
cd contracts && forge test                     # contracts
cd .. && pnpm typecheck && pnpm test           # TypeScript
pnpm check-shanghai                            # build + Cancun opcode scan
pnpm check-setup                               # Aevum RPC + balances for keys in .env
AEVUM_FORK=true forge test --match-path "test/fork/*"   # from contracts/, against real tUSD8
```

End to end (each spawns anvil, deploys and pays over HTTP; run them one at a time, use `fork` instead of `anvil` for a fork of Aevum): `FACILITATOR_E2E=anvil` in `services/facilitator`, `SDK_E2E=anvil` in `packages/sdk`, `SELLERS_E2E=anvil` in `services/sellers`, `MCP_E2E=anvil` in `mcp`, `WEB_E2E=anvil` in `web`, each with `pnpm exec vitest run test/e2e.test.ts`.

## The web app

The design is **Season Pass**, after the Mumbai local train's station nameboard, monthly season pass and fare chart. A season pass already is a scoped budget (class, validity, fare), so caps, categories, expiry and revoke map straight onto it: a revoked session is stamped CANCELLED.

<table>
  <tr>
    <td width="50%"><img src="docs/assets/market.png" alt="Market page: the fare chart, every stall with class, mode, fare on one shared log scale and a payee badge; the shady stall shows PAYEE MISMATCH."></td>
    <td width="50%"><img src="docs/assets/stall.png" alt="Stall page for Case notes search: 0.0010 tUSD8 per query, payee confirmed, identity, agent card, 0.25 tUSD8 stake, and two on-chain receipts."></td>
  </tr>
  <tr>
    <td align="center"><code>/market</code>: the fare chart, read live from Aevum</td>
    <td align="center"><code>/stall/3</code>: payee, identity, stake and on-chain receipts</td>
  </tr>
</table>

| Page | What's there |
|---|---|
| `/` | Nameboard, the agent season pass explained, live numbers, the fare chart, latest receipts as tickets |
| `/market` | Every stall's fare on one shared scale, filters by text, category, mode and price, ratings and payee badges |
| `/stall/[id]` | Price, usage, payee, identity, stake, receipts, ratings |
| `/wallet` | Owner console: gasless deposit, sessions with caps, live cap meters, Revoke, channels, refunds, ratings |
| `/sell` | Register an identity, run the live 402 check, stake and list; "My stalls" earnings |
| `/tasks` | Task board and the human review queue |
| `/activity` | Live feed of payments and refusals |

## Tech stack

| Layer | Tools |
|---|---|
| Chain | QDay Aevum testnet (Shanghai EVM), tUSD8 |
| Contracts | Solidity, Foundry, OpenZeppelin 5.1.0 |
| Payments | x402 v2, EIP-712, EIP-2612 permit, EIP-3009 |
| Services | TypeScript, Node, Express, viem, SQLite (`node:sqlite`) |
| Agent | Model Context Protocol SDK, Claude Code plugin, any OpenAI-compatible LLM for the stalls |
| Web | Next.js 15, React, Tailwind 4, viem |
| Tests | Foundry (unit, fuzz, invariant, fork), Vitest, anvil |

## Repo layout

```
contracts/             Foundry project (src, test, script); Shanghai, OZ 5.1.0
packages/aevum/        viem chain defs, tUSD8 constants, ABIs, deployments loader, getLogsChunked, check-setup
packages/x402/         x402 v2 schemas, header codec, vault EIP-712 types
packages/sdk/          buyer (payingFetch + guards) and seller (paid() middleware, settler) SDKs
packages/testkit/      test-only anvil setup shared by the e2e suites
services/facilitator/  the x402 facilitator, pays gas, SQLite rails
services/sellers/      demo stalls 1 to 8 on one server, seed script
mcp/                   MCP server (stdio) for Claude Code and Codex; holds only the session key
web/                   Next.js app: market, owner console, seller onboarding, tasks, activity
claude-plugin/         Claude Code plugin: the MCP server, a "how to shop" skill, /clawdford:budget
market/<chainId>/      static stall catalog and agent cards the chain points at (D23)
tools/                 Shanghai bytecode checker
docs/                  PRD, phases, progress, decisions, QDay notes, demo run records
deployments/           <chainId>.json written by the deploy script
```

## Docs

- [Product requirements](docs/PRD.md)
- [Phase plan](docs/PHASES.md) and [progress](docs/PROGRESS.md)
- [Decisions](docs/DECISIONS.md) and [QDay notes](docs/QDAY_NOTES.md)
- Run records: [Aevum](docs/demo-runs/2026-11-25-aevum.md), [fork with Claude Code](docs/demo-runs/2026-11-25-fork.md)

## License

MIT, see [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).

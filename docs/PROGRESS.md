# Progress

Newest first. One entry per phase (see `docs/PHASES.md`).

## Next session: start here

State on Dec 8 (end of day): everything is built and merged (PRs up to #28). Protocol and the 8 demo stalls are live on Aevum, `@clawdford/mcp@0.1.0` is on npm, the README is done, and the landing page is live at https://clawdford-market.pages.dev (works on phones). **Two jobs left: record the demo video, then submit on DoraHacks.** Work on branch `phase/11-submission`.

Deadlines: feature freeze Dec 10, 12:00 IST; DoraHacks submission Dec 11 before 13:30 IST (08:00 UTC), aim for Dec 10; Demo Day Dec 15, 11:30 IST (live 3 to 5 minutes if in the top 5, someone must be available).

### Job 1: demo video (3 to 5 minutes, required)

Setup, from the repo root (keys in `.env`):

1. Check funds first: `pnpm check-setup` (Nov 26 balances in item 6 below). If tUSD8 is short, record on the fork instead with `pnpm --filter @clawdford/mcp dev-stack` (writes `mcp/dev-mcp.json` and prints the web env line).
2. Start the stack: `pnpm --filter @clawdford/facilitator start` and `pnpm --filter @clawdford/sellers start`.
3. Web app as a production build (dev mode pauses to compile each page): stop any `next dev`, then `CHAIN_ID=44005 FACILITATOR_URL=http://127.0.0.1:4020 pnpm --filter @clawdford/web build` and the same env with `start`. Warm `/`, `/market`, `/activity`, `/wallet` with `curl` before recording.
4. Fresh agent session: sessions 1 and 2 have expired. From `mcp/` run `pnpm owner session --approve` (or create the pass in the owner console on camera, beat 2) and start Claude Code with the printed `aevum-mcp-<id>.json` via `claude --mcp-config`.
5. Do one dry run of the prompt before recording; reset by creating a new session.

Shot list (PRD section 13, target about 4 minutes):

| Beat | Time | On screen |
|---|---|---|
| Hook | 0:00 to 0:30 | Landing page arrival (train, board, Clawd waves) and the line "agents can't pay, and a wallet is dangerous" |
| Owner console | 0:30 to 1:15 | `/wallet`: gasless deposit, create a pass with caps and a 2 h expiry, copy the session config |
| One prompt | 1:15 to 2:45 | Claude Code: "Review this NDA and write a risk memo. Budget 1 tUSD8." Split screen with `/activity` filling in: dataset stream, case search, LexModel per token, skill license, judge, human review approved |
| Shady stall | 2:45 to 3:15 | The agent refuses the Shady stall (payee mismatch) |
| Over the cap | 3:15 to 3:45 | Ask for something over the per-call cap; the vault rejects it (`PerPaymentCapExceeded`) |
| Revoke | 3:45 to 4:15 | Hit Revoke in `/wallet`; the next call fails; unused channel funds come back |
| Close | 4:15 to 4:30 | One explorer link to a real tUSD8 payment, the landing URL, the npm line `npx -y @clawdford/mcp` |

Then: upload to YouTube (unlisted is fine) or Loom, put the link in the README "For judges" table (replace `_link added before submission_`), and keep a local copy. Backup if the live run misbehaves: the recorded runs in `docs/demo-runs/2026-11-25-aevum.md` and `2026-11-25-fork.md` show the same flow with explorer links.

### Job 2: DoraHacks BUIDL (Aevum Builder Challenge #1, track Native AI Assistants)

Form fields (verified, `docs/QDAY_NOTES.md` question 4). Have these ready before opening the form:

- Logo: `landing/public/apple-touch-icon.png` (square) or `favicon.png`; cover image `landing/public/og.png` or `docs/assets/banner.png`.
- Name: Clawdford Market. One-liner: "AI agents buy AI services per request in tUSD8, on a budget they can never exceed." (the banner line; the landing headline is "Give your agent a budget, not a wallet").
- Tags: AI agents, payments, x402, MCP, Aevum, QDay.
- Markdown description: problem, how it works, key features, tech stack, hackathon requirements (Aevum use: addresses, explorer links, deploy block). Draft it from the README sections; save the draft as `docs/dorahacks.md` so it is in the repo.
- Links: GitHub https://github.com/DewashishCodes/clawdford-market-aevum (required), the video (required), website https://clawdford-market.pages.dev, npm `@clawdford/mcp`.
- Team info and contact: the owner fills these in on DoraHacks (account and personal details stay with the owner).

After submitting: tick PRD section 14, add a PROGRESS entry with the BUIDL link, mark phase 11 done in `docs/PHASES.md`, merge `phase/11-submission`, and confirm someone is free on Dec 15 at 11:30 IST.

### Reference

5. **Landing page:** `landing/` (D26), Cloudflare Pages project `clawdford-market`. Redeploy: `pnpm --filter @clawdford/landing build` then `npx wrangler pages deploy landing/dist --project-name clawdford-market --branch main`. Optional: a Marathi reader checks "क्लॉडफर्ड मार्केट" on the nameboard and in the landing nav.
6. **Funds left** (Nov 26, unchanged since): deployer about 1.8 tUSD8 and 0.54 tQDAY; owner 0.2 tUSD8 in wallet plus about 0.69 in the vault, 0.039 tQDAY; seller's 2 tUSD8 is staked and it has earned about 0.3; facilitator about 0.3 tQDAY.
7. Known polish items, only if time allows before the freeze: stall pages show the local seller endpoint (`http://127.0.0.1:4030/...`); refusal reasons on `/activity` are raw error names (`PerPaymentCapExceeded`); most stalls are unrated. Still open: PRD questions 1 to 3 in `docs/QDAY_NOTES.md`. The SDK e2e stream test failed once in six runs locally (5 second close window); rerun if CI flakes there.
8. Local only, not committed: `.claude/` holds the Impeccable design skill, its agents and its hooks (`settings.local.json`); `docs/assets/Train_pulling_into_station_2e765ef8.mp4` is the raw arrival video (the page ships a smaller copy).

## Landing page (Dec 8)

- `landing/`: Vite + Tailwind 4 static site in the Season Pass look (D26). `pnpm --filter @clawdford/landing dev | build | test`; the built site is `landing/dist`, with relative paths so it works from any host or subfolder.
- Arrival: a generated video of a train pulling into a market station plays once; at 2 s the board letters itself ("Pay per call. Never the wallet."), the nav slides in and pixel Clawd hops onto the board and waves, then the page nudges down to the hero. A "Ride again" stop at the end of the page replays it.
- Scroll story: six pixel chapters (pass, station, market, shady stall, fare gate, home) scrubbed by scroll from sprite strips drawn with `landing/pixel/toolkit/market_sets.py` (vendored MyClawd toolkit). Other sprites: `hi_set.py` (Clawd's wave), `qcoin_set.py` (the spinning QDay Q coin).
- Receipt trail: session 1 of the Aevum run written in the gaps between sections along a dotted route (`src/trail.ts`, `src/ledger.ts`).
- Sections: hero, story, tagline, three riders, safety, Under the hood (an 11-hop sequence of a real payment, the four modes, the stack with brand logos, contracts with explorer links, coverage bars, the 10 MCP tools, Aevum's rules), proof, install, FAQ, Meet the developer, final call to action, GitHub star buttons in the nav, hero and final card.
- Hosted on Cloudflare Pages (https://clawdford-market.pages.dev, PR #28) after a mobile pass (PR #27): buttons hidden on small screens stay hidden, and on portrait phones the arrival video zooms so the board fills the width.

## MCP published to npm (Dec 8)

- `@clawdford/mcp@0.1.0` is on npm under the `clawdford` org (owner `dewashishcodes`, 2FA on). Published from the packed tarball (`pnpm pack`, so `workspace:*` is rewritten) with `npm publish <tgz> --access public --auth-type=web`; the browser approval needs a real terminal, not a `!` command. The first version took about 3 minutes to become visible after npm's processing.
- Checked from an empty folder: `npx -y @clawdford/mcp@0.1.0` starts the server, lists all 10 tools and `market_search` reads the 8 stalls from Aevum (throwaway session key, nothing paid). The plugin pins `@clawdford/mcp@0.1`, so 0.1.x releases reach it.
- Next release: bump `version` in `mcp/package.json`, then the same pack and publish.

## Loaders (Dec 8)

- `web/components/loader.tsx`: `Loader` (signboard label over an indicator track with a yellow block running along it), `Spinner` for busy buttons, `FareChartSkeleton`. `loading.tsx` for `/`, `/market` and `/stall/[id]`; loaders on wallet, activity, tasks and My stalls; spinners on deposit, create session, revoke, check and list. Reduced motion stops the animations (D25). PR #20.

## Season Pass redesign of the web app (Dec 8)

- Picked from a round of five directions (and a round of calmer hybrids) published as a private options page: "Season Pass", after the Mumbai local's station nameboard, monthly season pass and fare chart. A season pass already is a scoped budget (class, validity, fare), so caps, categories, expiry and revoke map onto it.
- Board yellow and ink on ticket white, square corners, Barlow Condensed signage, Barlow body, IBM Plex Mono for fares, a Marathi line on the nameboard (needs a native speaker's check). Light only.
- Home: nameboard, hook, a season pass card that explains each cap and links to Wallet, live numbers, the fare chart and the latest receipts as tickets. Market is the fare chart with every fare on one shared log scale. Wallet shows revoked sessions as a CANCELLED stamp and cap meters with four states (slack, ok, near, hit). Other pages pick the look up from the shared classes.
- `PRODUCT.md` at the root holds product context for design work (Impeccable skill). PR #19, D24.

## Static stall metadata on Aevum (Nov 26)

- `market/44005/` holds the catalog and both agent cards; `pnpm --filter @clawdford/sellers repoint` pointed the 8 stalls and 2 identities at the GitHub copies (10 txs, seller gas only, D23). The web app on Aevum now shows stall names, descriptions and payee badges without a public sellers server. Tx list in `docs/demo-runs/2026-11-25-aevum.md`.

## Onboarding quick wins (Nov 25)

- `npx -y @clawdford/mcp`: the MCP server is a single bundled file with the Aevum deployment built in (D22). Tested by installing the packed tarball into an empty folder and calling `market_search` on Aevum with only `SESSION_KEY`, `SESSION_ID` and `FACILITATOR_URL` set. CI builds the bundle and starts it. Not yet published to npm (needs the owner's npm login and the `@clawdford` scope).
- Claude Code plugin `clawdford` in `claude-plugin/` with a marketplace at the repo root: the MCP server, a "how to shop" skill and `/clawdford:budget`; the session key is a sensitive plugin option. `claude plugin validate` passes for both.
- Seller dashboard ("My stalls" on `/sell`, `/api/seller/[address]`): earnings per stall net of the fee (summed per payment, as the vault rounds), payments, open channels, tasks in flight, ratings, stake and unstake status, latest payments. Web e2e covers it.

## Phase 10, part 2: every workflow on Aevum (Nov 25)

- Seeded the 8 demo stalls on Aevum (`deployments/stalls-44005.json`), ran facilitator and sellers locally against the public RPC, and ran workflows 1 to 7 plus the listing half of 8 with real tUSD8. Explorer links in `docs/demo-runs/2026-11-25-aevum.md`. Session 1 cost the owner 0.3085 tUSD8 net; refunds after revoke came back through the seller's settler.
- `mcp/scripts/owner.ts` (`pnpm owner deposit | session | revoke | status`): the owner console's calls from the command line, for runs without a browser wallet. `call-tool` takes `MCP_CONFIG`.
- New owner key funded from the deployer (1.2 tUSD8, 0.05 tQDAY). `REVIEW_TOKEN` set in `.env`.

## Phase 10, part 1: agent ratings, channel resume, seller key (Nov 25)

- Web: creating a session also sends the agent key gas (default 0.005 tQDAY) so `rate_service` works (D21). The dev stack does the same.
- SDK + MCP: open stream channels are saved to `STATE_DIR` and resumed after a restart; `close_channels` then still pays the last call. Saved channels that do not match the session and stall on chain (e.g. left from a reset fork) are ignored (D21). MCP e2e restarts the agent with a stale entry in the file.
- Seller key created and funded on Aevum (tUSD8 tx `0xf72c8420...0da87e`, tQDAY tx `0x8e22594d...71c8b6`). Groq wired into the demo stack.

## Phase 9: web app (Nov 25)

- `web/`: Next.js 15 (App Router) + Tailwind 4, one teal accent, light and dark. Pages: `/` (hero, how it works, live stats, latest receipts), `/market` (filters by text, category, mode and max price; rating; Confirmation of Payee badge from the agent card), `/stall/[id]` (price, usage, payee, identity, stake, receipts, ratings), `/wallet` (owner console), `/sell`, `/tasks`, `/activity` (polls every 3 s).
- Owner console: gasless deposit (EIP-3009 signature relayed by the new facilitator `POST /deposit`) or approve + deposit, withdraw, create a session (caps, expiry, categories, stall allowlist, agent may approve; the agent key is generated in the browser and the Claude Code and Codex setup is shown once), live spend bars, Revoke, channel Close and Get refund (D20), rating receipts (D16).
- `/sell`: register an identity, then the 402 check (endpoint answers 402 with an x402 quote paying the payee through this vault, and the agent card names the same payee) before stake and list. `/tasks`: task board and the human review queue through a proxy route; the reviewer's token stays in the browser.
- Server: in-memory indexer over all protocol events from the deploy block (1,000-block chunks, 6 in parallel), receipts derived from `Paid`, `ChannelClaimed` and `TaskReleased`, facilitator refusals merged into `/activity`. Server fetches of on-chain URLs are limited to public https on Aevum (D19).
- Wallet: plain viem over `window.ethereum` with "Add Aevum to wallet", legacy txs, simulate first for readable contract errors; `DEV_WALLET_KEY` on local chains only (D18).
- `pnpm --filter @clawdford/mcp dev-stack` now also leaves the owner 0.4 tUSD8 in the wallet and prints the web start line; `call-tool` runs one MCP tool as the dev agent.
- Verified on the Aevum fork in Chrome with the dev wallet plus the MCP agent: workflows 1 (gasless deposit, session with setup snippet), 2 to 4 and 6 (agent pays, shady refused), 5 (reviewer approves in `/tasks`, agent verifies and releases), 7 (Revoke, channels enter the window, next agent call `SESSION_REVOKED`, refund) and 8 (identity, 402 check pass and fail, stake and list stall 13). Fixed along the way: dev wallet reconnect, review message, Codex snippet `RPC_URL`, orphaned channels (D20), activity order within one block time.
- `WEB_E2E=anvil|fork`: 7 tests of the server queries against the seeded market, plus a URL guard unit test. CI runs it on anvil and builds the web app.

## Phase 8: MCP server (Nov 25)

- `mcp/`: stdio MCP server (`@modelcontextprotocol/sdk` 1.32) holding only the session key, configured by env (never reads the repo `.env`). Tools: `market_search` (stalls from chain, names and usage from each stall's `metadataURI`, ratings, whether the session's category mask allows it), `wallet_status`, `call_service`, `buy_license`, `download_skill` (installs `SKILL.md`, safe folder names, never overwrites), `create_task`, `get_task` (verifies the result against the on-chain hash), `approve_task`, `rate_service`, `close_channels`. Every result carries a `budget` block; refusals return the readable code with `charged: "nothing"`. Pays only a stall's registered endpoint.
- Facilitator `POST /approve` relays `approveWithSig`; buyer SDK `approveTask` (D17). Ratings need gas on the agent key (D16).
- Demo catalog entries now carry a `usage` line for agents. The demo market test setup moved to `services/sellers/test/market.ts` (shared by the sellers and MCP e2e).
- `pnpm --filter @clawdford/mcp dev-stack`: fork of Aevum with the facilitator, seeded stalls and a funded session; writes `mcp/dev-mcp.json`.
- E2E (`MCP_E2E=anvil|fork`): 11 tests through a real MCP client, including Shady refused (`PAYEE_MISMATCH`), task approved and released, and revoke (`SESSION_REVOKED`). Passes on anvil and on the Aevum fork; CI runs it on anvil. Also checked the server over real stdio via `pnpm --silent start` against live Aevum.
- Done criterion met: headless Claude Code (Sonnet) given the PRD demo prompt with only these tools searched the market, paid six stalls (dataset stream, case search, LexModel stream, skill license, draft judge, human review with approval), closed its channels and wrote the memo with a cost breakdown, spending 0.3065 of a 1 tUSD8 budget. Transcript in `docs/demo-runs/2026-11-25-fork.md`.

## Phase 7: demo stalls and seed script (Nov 25)

- `services/sellers`: one Express server with all eight PRD 8.5 stalls, each a `createSeller` + `paid()` route: LexModel chat (stream, metered by the provider's token count), clause risk dataset (stream, per row, bundled CSV), case notes search (exact), risk memo writer skill (license, a real skill file), draft judge (exact, LLM grader), batch embeddings (task, delivered by `submitResult` on its own), human review board (task, reviewer queue behind a bearer token) and the Shady stall (demo fixture, 10x quote, card names another payee).
- Seed (`pnpm --filter @clawdford/sellers seed`): registers two identities (demo and shady) with http agent cards (D14) and the eight stalls at `minStake`, writes `deployments/stalls-<chainId>.json`. Refuses anvil keys on Aevum.
- LLM stalls take any OpenAI-compatible endpoint (D15). Inputs are validated before the 402, so nobody pays for a rejected request. Task result URLs serve the exact bytes whose keccak256 is the on-chain `resultHash`.
- `GET /catalog` lists the stalls; stall `metadataURI`s point at it.
- Testkit: `fund(to, amount)` helper (mint on anvil, transfer from the Aevum deployer on the fork).
- E2E (`SELLERS_E2E=anvil|fork`): workflows 2 to 6 with a fake LLM: case search and judge with receipts, LexModel and dataset streams with a settler claim, close and refund, license purchase recorded on chain, human review approved then released by the owner, embeddings job delivered, Shady refused with `PAYEE_MISMATCH`, payment above the session cap refused with `CAP_EXCEEDED`. 10 tests pass on anvil and on the Aevum fork. CI runs it on anvil.

## Phase 6: buyer and seller SDKs (Nov 24)

- `@clawdford/sdk/seller`: `createSeller` + `paid()` Express middleware for `exact`, `license`, `stream` and `task`. Answers 402 with a fresh signed quote; settles exact, license and task through the facilitator before the handler; streams check the voucher locally (channel and session read from chain, agent signature) and meter the cost when the handler writes its headers. Voucher store in SQLite. `settleNow` / `startSettler` claim through the facilitator and finalize closed channels. `submitResult` for tasks, `serveAgentCard`.
- `@clawdford/sdk/buyer`: `createBuyer` + `payingFetch` (402 to sign to retry), guards before signing (session revoked or expired, Confirmation of Payee against the stall and the on-chain agent card, price against the on-chain unit price and the per-call budget), channels that open, top up and close themselves, readable refusal codes (`PAYEE_MISMATCH`, `OVERPRICED`, `CAP_EXCEEDED`, `SESSION_REVOKED`, ...). Returns `{ data, receipt, spent }`.
- Facilitator (option B, D13): `/claim` and `/close` so sellers never need gas, with a 0.01 tUSD8 minimum claim on open channels.
- Decisions D12 (pay-as-you-go streams), D13 (facilitator pays sellers' gas), D14 (agent card from the identity's on-chain URI).
- `packages/testkit`: shared anvil setup (deploy, one stall per mode, funded session) for both e2e suites.
- SDK e2e: exact, license, four metered stream calls with a top up, settler claim, close and refund to the owner, task escrow plus `submitResult`, `OVERPRICED`, `PAYEE_MISMATCH`, revoke. Passes on anvil and on the Aevum fork. CI now runs both e2e suites on anvil.

## Phase 5: x402 package and facilitator (Nov 24)

- Checked the current x402 spec: v2 headers `PAYMENT-REQUIRED`, `PAYMENT-SIGNATURE`, `PAYMENT-RESPONSE`, base64 JSON, CAIP-2 networks. Facts in `docs/QDAY_NOTES.md`; how our payloads differ in D11.
- `packages/aevum`: committed ABIs (`pnpm export-abis` regenerates them from `contracts/out`) and `loadDeployment(chainId)`.
- `packages/x402`: zod schemas for `PaymentRequired`, `PaymentPayload` and facilitator bodies, one shape per scheme (`exact`, `batch-settlement`, `escrow`); header encode/decode; vault EIP-712 domain and types with a test that reads the Solidity typehash strings so they can't drift.
- `services/facilitator`: `/supported`, `/verify` (requirement checks, then the real vault call as `eth_call`; the custom error name is the reason code), `/settle` (same checks, then a legacy tx; returns receipt, channel or task id), `/activity` (recent settles and refusals plus gas balance). Settles run one at a time. SQLite rails (built-in `node:sqlite`) cap settles per IP, per session and overall per UTC day. Refuses anvil keys on Aevum, warns on low tQDAY.
- E2E test (opt in, `make e2e-anvil` / `make e2e-fork`): spawns anvil, runs `Deploy.s.sol`, registers stalls, funds a session, then pays exact through x402 headers, refuses the replay, tampered requirements, an over-cap quote and a revoked session, opens and tops up a channel, escrows a task. Passes on plain anvil and on a fork of Aevum with the real tUSD8.
- 24 TypeScript tests in CI (+6 e2e locally). Contracts unchanged.

## Phase 4: reputation, invariants, fork tests, deploy script (Nov 24)

- `ReputationRegistry`: one rating (1 to 5) per paid receipt, only by the session owner or agent; `average` (x100) and `count` per stall.
- Invariant suite (`test/invariant/`): a handler drives exact pays, disallowed-category pays, channel open / top up / claim / close / finalize, task create / submit / approve / auto release / dispute / resolve / cancel, deposits, withdrawals, time jumps and a rare revoke. 7 invariants hold over 128 runs x 64 calls: vault fully backed (free + channels + escrow), stakes fully backed, total cap, daily cap, no disallowed category paid, no charge after revoke.
- Fork tests (`test/fork/`, opt in with `AEVUM_FORK=true`): real tUSD8 domain, permit deposit, gasless EIP-3009 deposit and a full `payExact`, all passing against `rpc-test.qday.info`.
- Verified the real tUSD8 matches `MockTUSD8` (domain, version "2", 6 decimals, permit and 3009 typehashes). See `docs/QDAY_NOTES.md`.
- `script/Deploy.s.sol` deploys everything and writes `deployments/<chainId>.json` with addresses and deploy block. Verified with legacy txs on a local Shanghai anvil.
- 107 tests (+4 fork tests skipped offline). Coverage 99.4% lines, 97.5% branches.
- Deployed to Aevum testnet at block 4,018,135 (PR #6). Addresses in the README and `deployments/44005.json`. Treasury and arbiter are the deployer key for now.

## Phase 3: vault payment modes (Nov 24)

- Vault source split into `VaultBase`, `VaultChannels`, `VaultTasks`; still one deployed `AgentVault` (22.2 KB runtime).
- Stream: agent-signed `OpenChannel` / `TopUp` (charged against caps), cumulative `Voucher` claims in batches with a receipt per claim, close by owner, agent or agent signature, 10 minute challenge window, `finalizeClose` refund. Revoke starts the window on every open channel (max 16 per session).
- Task: agent-signed `CreateTask` escrow, `submitResult` before the deadline, approve by owner or by agent when allowed (direct or signed), `autoRelease` after a 1 hour review window, owner `dispute`, arbiter `resolve` split, `cancel` refund after the deadline.
- `_refund` credits total spend fully and today's spend only for same-day charges.
- 97 contract tests. Coverage 99.4% lines, 97.4% branches.
- Decisions D7 to D10 logged.

## Phase 2: vault core (Nov 24)

- `AgentVault`: owner balances funded by approve, permit or gasless EIP-3009 `receiveWithAuthorization` (relayed, always credited to the signer).
- Sessions: agent key, per-payment / daily (UTC day) / total caps, expiry, category mask, optional stall allowlist, `agentCanApprove` flag, instant final revoke. `remaining()` view for the MCP `wallet_status` tool.
- `_charge`: the single spend gate. Checks revoked, expired, stall active, category, allowlist, zero amount, per-payment, daily, total and owner balance, then books the spend.
- `payExact`: seller-signed quote + agent-signed intent, both EIP-712 under the vault domain. One payment per quote and per intent nonce. Pays payee minus the 3% fee and writes a receipt. License mode also records `licenses[owner][stall]`.
- 37 vault tests (balances, sessions, every `_charge` rule, signatures and replay, cross-chain signatures, license) plus a cap fuzz test across UTC days.
- Coverage: 98.8% lines overall, `AgentVault` 98.7%.
- Decisions D4 to D6 logged.

## Phase 1: registries (Nov 24)

- `MockTUSD8`: 6 decimals, EIP-712 domain ("tUSD8", "2"), EIP-2612 permit, EIP-3009 transfer / receive / cancel authorization.
- `IdentityRegistry`: minimal ERC-8004-style identity. Unique domain per identity, controller can update the agent card or hand over control.
- `StallRegistry`: stalls tied to an identity, staked in tUSD8 (approve or permit, permit front-run safe). Price, payee, quote key and endpoint updates. Unstake with cooldown; stake under cooldown stays slashable. Arbiter slashes to the harmed buyer or the treasury. Stalls below `minStake` go inactive. Paginated `listStalls` and a lean `paymentInfo` view for the vault.
- 32 tests including a stake accounting fuzz test. Coverage: 98.9% lines overall, `StallRegistry` 100% lines and branches.
- All three contracts pass the Shanghai opcode check. CI now also runs `forge fmt --check`.

## Phase 0: scaffold (Nov 24)

- pnpm workspace, shared `tsconfig.base.json`.
- Foundry project in `contracts/`: solc 0.8.24, `evm_version = "shanghai"`, OpenZeppelin pinned to v5.1.0, forge-std v1.9.4.
- `tools/check-shanghai.mjs`: fails the build if runtime bytecode uses BLOBHASH, BLOBBASEFEE, TLOAD, TSTORE or MCOPY. Self-tested.
- `packages/aevum`: viem chain definitions (Aevum 44005, fork 440050, anvil 31337), tUSD8 constants, `getLogsChunked` (1,000-block chunks, tested).
- `pnpm check-setup` prints chain id, head block and balances for each role key in `.env`. Verified live against `rpc-test.qday.info` (chain id 44005).
- Makefile targets: `test`, `anvil`, `fork`, `deploy-fork`, `deploy-aevum`, `check-shanghai`, `coverage`. Root pnpm scripts cover the same on machines without make.
- CI: forge build + test, Shanghai check, typecheck, vitest.

Open: wallets funded from faucet (needs the user: web faucet + Discord `/faucet`).

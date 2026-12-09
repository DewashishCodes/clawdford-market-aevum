# Demo video script (draft 4)

Runtime 4:30, 1920x1080, 30 fps, music at 100 BPM so every cut lands on a beat. Voiceover 602 words, generated in ElevenLabs line by line, one clip per shot. Generated from `video/shots.json` by `video/build-docs.py`; edit the JSON, not this file.

Pronunciation: tUSD8 "tee U S D eight", x402 "x four oh two", Aevum "AY-vum", Clawdford "CLAWD-ford", npx "N P X", MCP "M C P", EIP "E I P".

## Cold open (0:00 to 0:14)

**S1, 0:00, 7 s, Live capture.** Landing page arrival: the generated train video pulls into the market station.

> This is Clawdford Market.

**S2, 0:07, 7 s, Market at dusk.** Title card at dusk: Marathi nameboard line, CLAWDFORD MARKET, the one-liner, three chips.

> A market where the shoppers are AI agents, paying per request, on a budget they can never exceed.

## The problem (0:14 to 0:34)

**S3, 0:14, 10 s, Market at dusk.** Three shuttered stalls, each a gate an agent can't pass: create an account, add a card, paste an API key.

> Agents can already read, code and plan. But they can't pay. Every paid API still wants a human: an account, a card, a key.

**S4, 0:24, 10 s, Market at dusk.** An agent hot wallet card with its private key; the balance drains from 1,000.00 to 0.00 as three failure tags appear.

> And giving an agent a funded private key is worse. One leaked log, one retry loop, one prompt injection, and the wallet is empty.

## The idea (0:34 to 0:48)

**S5, 0:34, 14 s, Market at dusk.** The answer: an agent season pass, printed like a Mumbai local pass, with every cap written on it.

> So we give the agent a budget, not a wallet. Like a Mumbai local season pass: caps per payment, per day and in total, the classes it may buy, an expiry, and a cancel button for the owner.

## What we built (0:48 to 1:16)

**S6, 0:48, 20 s, Engineering sheet.** Sheet 01: the whole system as an isometric market square on the Aevum slab: owner's house, the AgentVault, the fare gate, the facilitator porter, the agent, eight stalls.

> Here's what we built. On Aevum, an AgentVault holds the owner's tUSD8 and enforces every rule, beside registries for stalls, seller identities and ratings. A facilitator relays payments and pays the gas. Sellers plug in with our SDK, agents through an MCP server on npm, and owners through a web app.

**S7, 1:08, 8 s, Engineering sheet.** Sheet 02: the vault exploded into VaultBase, VaultChannels and VaultTasks, three registries beside it, the bytecode bar at 22.2 KB of 24,576.

> It's one vault in three layers, twenty-two kilobytes, built Shanghai-safe for Aevum.

## Seller onboarding (1:16 to 1:50)

**S8, 1:16, 14 s, Product stage.** Seller onboarding, part 1: the real route from services/sellers/src/app.ts, and the 402 it now answers, with the PAYMENT-REQUIRED header decoded.

> Selling takes one line. Wrap any route in paid, set a price and a mode. Now the route answers 402, Payment Required, with an x402 header carrying a quote signed by the seller.

**S9, 1:30, 12 s, Product stage.** Seller onboarding, part 2: /sell with identity, stall form and the live 402 check passing.

> On the sell page, the seller registers an identity pointing at its agent card, describes the stall, and the app checks the endpoint live before anything is staked.

**S10, 1:42, 8 s, Product stage.** The real /market fare chart read from Aevum, the new stall highlighted.

> Then it stakes tUSD8, and the stall is on the fare chart for every agent to find.

## Owner and agent onboarding (1:50 to 2:24)

**S11, 1:50, 12 s, Product stage.** Owner onboarding: /wallet, the deposit card and a wallet signature sheet for ReceiveWithAuthorization, marked no gas.

> Now the owner. One signature deposits tUSD8 into the vault, with no gas: it's an EIP-3009 authorization the facilitator submits.

**S12, 2:02, 10 s, Product stage.** The pass is issued: session card with empty cap meters, and the session config the agent gets.

> Then a pass: point two per payment, one a day, two in total, two hours. The agent gets a session key, never the wallet.

**S13, 2:12, 12 s, Product stage.** Agent onboarding in Claude Code: plugin install, /mcp with 10 tools, /clawdford:budget; the npm card for every other client.

> In Claude Code it's one plugin install; any other agent runs npx clawdford M C P. Ten tools appear, and the agent can see its own budget.

## Under the hood (2:24 to 3:12)

**S14, 2:24, 16 s, Engineering sheet.** Sheet 03: one exact payment, hop by hop, between Agent, Stall, Facilitator and AgentVault.

> Here's every payment. The agent calls a stall and gets a 402 with a signed quote. It checks the payee, signs an intent with its session key and retries. The facilitator verifies, then settles on chain.

**S15, 2:40, 10 s, Engineering sheet.** Sheet 04: confirmation of payee. Quote, StallRegistry and agent card all show 0x2cC4…c87b; the shady case below shows the mismatch.

> That payee check is confirmation of payee for agents: the quote, the on-chain registry and the seller's agent card must all name the same address.

**S16, 2:50, 12 s, Engineering sheet.** Sheet 05: the fare gate for _charge(). Nine lamps, nine checks listed; the coin passes and splits 97% to the payee, 3% to the treasury.

> In the vault, one function runs nine checks, from revoked and expired to all three caps and the balance. Pass, and the seller is paid minus three percent. Fail, and nothing moves.

**S17, 3:02, 10 s, Engineering sheet.** Sheet 06: the four modes as four objects: a ticket (exact), a meter with vouchers (stream), a locker (task), a stamped licence (license).

> Every mode goes through that gate: exact per call, stream with signed vouchers, task with escrow, and license, bought once.

## The whole workflow, live (3:12 to 3:54)

**S18, 3:12, 16 s, Product stage.** The live run, part 1: Claude Code on the left, the real /activity feed on the right.

> Now live on Aevum. One prompt: review this NDA and write a risk memo, with a one tUSD8 budget. Claude Code searches the market, streams a clause dataset by the row, pays for case search, and chats with LexModel per token.

**S19, 3:28, 16 s, Product stage.** The live run, part 2: license, skill installed, judge, task escrow, reviewer approval in /tasks, hash verified, channels closed.

> It buys a memo-writing skill once and installs it, gets its draft graded, then hires a human reviewer: the fee sits in escrow until the reviewer approves and the agent checks the result hash.

**S20, 3:44, 10 s, Product stage.** The result: the memo and its cost table, and one payment open in the Aevum explorer.

> The memo comes back with a cost breakdown, about a third of the budget, and every line is a real payment on Aevum.

## When things go wrong (3:54 to 4:18)

**S21, 3:54, 8 s, Product stage.** The shady stall: its real stall page, the agent's PAYEE_MISMATCH refusal, the shady sprite.

> The shady stall names a different payee in its agent card. The agent refuses before signing.

**S22, 4:02, 8 s, Product stage.** Over the cap: a second agent's CAP_EXCEEDED, the real refused row in /activity, the pixel fare gate shut.

> A second agent on a tighter pass tries to overspend. The vault says no, before any transaction is sent.

**S23, 4:10, 8 s, Product stage.** Revoke: the pass gets the CANCELLED stamp, the next call fails, the real refund rows in /activity.

> And the owner hits revoke. The next call fails, and unused deposits come home.

## Engineering and close (4:18 to 4:30)

**S24, 4:18, 6 s, Engineering sheet.** Sheet 07: four big numbers and the stack.

> A hundred and seven tests, ninety nine percent coverage, tuned for Aevum.

**S25, 4:24, 6 s, Market at dusk.** End card at dusk: the closing line, the npx command, the website, the GitHub repo, Clawd waving beside the home sprite.

> Clawdford Market. Give your agent a budget, not a wallet.

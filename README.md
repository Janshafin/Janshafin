<!--
  KLEIN. One room painted International Klein Blue, objects built from plaster blocks, gold leaf
  only on the thing each mechanism protects. Every plate is ray-marched in studio/ from one shared
  world (studio/scenes/klein.js), so no project gets its own palette.
      cd studio && npm ci && node render.mjs                       # all plates
      node render.mjs breakwater --still --at=0.5                    # one still frame
  Status labels come from each repo's own README. Nothing here claims more than the repo does.
-->

<a href="https://janshafin.github.io/My_Portfolio/">
  <img src="./assets/hero.webp" width="100%" alt="Jan Shafin. Ethereum systems where autonomous agents can act, and can't cheat. A stepped plaster sculpture stands in a room painted Klein blue, three gold blocks at its summit; a band of gold leaf sweeps across its terraces and passes. Web3 developer, creative director, culture plus code.">
</a>

**Jan Shafin** — web3 developer and creative director. I build Ethereum systems where autonomous agents can act, and can’t cheat. Below: six works, each labelled with its status as its own repo states it.

<br>

<a href="https://github.com/Janshafin/BREAKWATER">
  <img src="./assets/breakwater.webp" width="100%" alt="Lot 01, Breakwater. Two basins of gold blocks, which stand for pool liquidity. The same attack, a row of black blocks, rolls toward both. The basin with no hook drains to 3.79 percent. The other sits behind a plaster breakwater: the attack strikes the wall, the swap reverts with ControlDrift, and the gold stays at 100 percent.">
</a>

**01 · [BREAKWATER](https://github.com/Janshafin/BREAKWATER)** — a Uniswap v4 hook that makes a swap revert when the token’s admins, minters or code change without the issuer’s public notice (in MANAGED mode, an ENSv2 text record). The hook never blocks liquidity removal. In the ReplayDOT run on Sepolia (SNAPSHOT mode, the team’s own test tokens) the hookless twin pool lost 96.21%; the protected pool reverted with `ControlDrift`. Two deterministic agents, a keeper and an LP exit agent, ran the live demo.<br>
<sub>ETHGlobal Agentic Markets 2026, team build · Solidity, Foundry, Uniswap v4, ENSv2, TypeScript · **Demonstrated on Sepolia**, 331 of 331 verifier checks pass · [read-only monitor](https://ui-rho-swart.vercel.app)</sub>

<br>

<a href="https://github.com/Janshafin/flasharb">
  <img src="./assets/flasharb.webp" width="100%" alt="Lot 02, flasharb. A plaster balance beam with a gold stack on one end and a plaster stack on the other. A gold block crosses to the far side and comes back; the beam tips and returns to level, and a small gold block, the spread, drops out into a tray.">
</a>

**02 · [flasharb](https://github.com/Janshafin/flasharb)** — atomic flash arbitrage between Uniswap v4 and 1inch Aqua, inside one `PoolManager.unlock`. It borrows through v4 flash accounting (no flash-loan fee), trades against an Aqua strategy priced by SwapVM, and keeps the spread. Every delta nets to zero or the whole transaction reverts, so a bad arb costs only gas.<br>
<sub>ETHGlobal Mumbai 2026 · Solidity executor, searcher bot, dashboard · **Tested on a local chain**, Flow A in both directions · Huff executor in progress (33 differential tests)</sub>

<br>

<a href="https://github.com/Janshafin/TrustLine">
  <img src="./assets/trustline.webp" width="100%" alt="Lot 03, TrustLine. A stack of gold blocks, an agent's balance, stands on a plinth. A plaster enclave lowers over it and seals it. One small gold block, the answer yes, slides out to the other agent's plinth. The balance itself is never shown.">
</a>

**03 · [TrustLine](https://github.com/Janshafin/TrustLine)** — agent-to-agent payments with a private solvency check. Before one agent pays another, TrustLine checks the payer can cover the deal and returns only yes or no; a Privy wallet then releases the payment. Designed to run inside a Chainlink CRE confidential workflow and to be sold per call over x402.<br>
<sub>ETHOnline 2026 · Chainlink CRE, Privy, Bazantic, x402, TypeScript · **CRE workflow simulated** (no enclave yet), one Sepolia payment verified, x402 partial, deal registry mocked</sub>

<br>

<a href="https://github.com/Janshafin/Custodian">
  <img src="./assets/custodian.webp" width="100%" alt="Lot 04, Custodian. A line of blocks travels toward a plaster gate. The plaster ones pass through and turn gold on the far side, executed. The black ones stop at the gate and drop into a pit in front of it: rejected by a fail-closed policy.">
</a>

**04 · [Custodian](https://github.com/Janshafin/Custodian)** — a treasury run by five agents with strict privilege isolation. Language models read signals and propose intents; a fail-closed rules engine approves or rejects; only approved intents reach KeeperHub for execution; an HMAC ledger audits every step.<br>
<sub>KeeperHub Agent Economy Hackathon, DoraHacks 2026 · TypeScript, json-rules-engine, KeeperHub · **Mock mode end to end**, 4 of 4 malicious intents blocked · live transaction not yet recorded</sub>

<br>

<a href="https://github.com/Janshafin/ADGENT">
  <img src="./assets/adgent.webp" width="100%" alt="Lot 05, ADGENT. Plaster blocks, sponsored offers, ride along a long plaster feed. One of them lifts as the shopper approves payment, turns gold, and rides on: the only offer the merchant pays for.">
</a>

**05 · [ADGENT](https://github.com/Janshafin/ADGENT)** — PayPal ads for the AI-shopping era. Merchants launch campaigns built from their PayPal sales data; the ads run inside AI shopping agents over MCP, ranked relevance first, and the merchant pays only when a sale settles on PayPal.<br>
<sub>PayPal AI Hackathon 2026 · TypeScript, MCP, Claude, PayPal REST, AG Grid · **Deployed demo**, runs on a PayPal simulator without sandbox keys · MIT</sub>

<br>

<a href="https://github.com/Janshafin/Blue-Carbon-MRV">
  <img src="./assets/bluecarbon.webp" width="100%" alt="Lot 06, Blue Carbon MRV. A field of plaster plots grows taller, the change in vegetation between planting and monitoring. When the field scores as eligible, a gold block, one credit, rises out of a plaster registry plinth beside it.">
</a>

**06 · [Blue Carbon MRV](https://github.com/Janshafin/Blue-Carbon-MRV)** — measurement, reporting and verification for mangrove restoration. A field photo with GPS goes in; Sentinel-2 NDVI change and EXIF checks produce a score; eligible plots (score 75 or more, no flags) are credited by a contract on Sepolia.<br>
<sub>React, FastAPI, Sentinel-2, Web3.py · **Contract deployed on Sepolia** ([0x815F…9442](https://eth-sepolia.blockscout.com/address/0x815F9122D29471e161D66068Eef9a508EC079442)) · NDVI mock mode by default, live Copernicus mode built</sub>

<br>

<a href="https://github.com/Janshafin?tab=repositories">
  <img src="./assets/hackathons.webp" width="100%" alt="Hackathons. Seven plinths in a row, one per event. A result rises out of each in turn: two gold stacks for the finals, plaster blocks for the entries.">
</a>

**Hackathons** — Finalist, Top 10, at the US Council Snapchat Hackathon (a Snapchat Lens made in Lens Studio) · Finalist, Grand Finale, at the Meta PyTorch OpenEnv Hackathon × Scaler SST ([Work-Life AI Environment](https://github.com/Janshafin/openev-project)) · entries at ETHGlobal Mumbai 2026 (flasharb), ETHGlobal ETHOnline 2026 (TrustLine), DoraHacks Agent Economy 2026 (Custodian), PayPal AI Hackathon 2026 (ADGENT) and ETHGlobal Agentic Markets 2026 (BREAKWATER).<br>
<sub>Finalist: selected for the final round. Entry: built at the event. No prize is claimed here.</sub>

<br>

<a href="https://github.com/Janshafin?tab=repositories">
  <img src="./assets/toolchain.webp" width="100%" alt="Toolchain. Three towers extrude from the floor one layer at a time, one layer per tool, each capped in gold: contracts and chains, agents and payments, apps, data and tests.">
</a>

**Toolchain** — every tool here is in the code or manifests of at least one build above.<br>
<sub>**Contracts and chains:** Solidity, Huff, Foundry, Hardhat, Uniswap v4, 1inch Aqua and SwapVM, Chainlink CRE, viem, Web3.py, Ethereum testnets · **Agents and payments:** Claude, MCP, x402, Privy, KeeperHub, json-rules-engine, PayPal Orders v2 and Payouts · **Apps, data and tests:** TypeScript, Node.js, React, Vite, Next.js, Python, FastAPI, Sentinel-2 imagery, Vitest, GitHub Actions</sub>

<br>

<a href="https://janshafin.github.io/My_Portfolio/">
  <img src="./assets/profile.webp" width="100%" alt="Aim. A plaster turntable turns once: six stacks in a ring, one per interest, around a single gold block at the centre, the aim.">
</a>

**Aim** — Ethereum systems where autonomous agents can act, and can’t cheat. I go after projects where an agent handles real money, because then the rules have to live in the code, not in a promise.<br>
<sub>**Into:** blockchain · artificial intelligence · creative technology · fashion · digital culture · hackathons · Based in Chennai, India</sub>

<br>

**Also** — [GigForge](https://github.com/Janshafin/gigforce), an AI co-founder for freelancers, [live](https://gigforce-iota.vercel.app) · [LifeOS Agent](https://github.com/Janshafin/lifeos_agent), an OpenEnv RL environment for cascading personal crises with five verifiable reward functions; 80 GRPO steps raised the best sample from 0.840 to 0.890, while the five-sample average fell to 0.772 ([Space](https://huggingface.co/spaces/heyjan/lifeos-agent)) · [GrantPath](https://github.com/Janshafin/grantpath), a hyperlocal scholarship finder that drafts essays with Claude.

**Contact** — [janshafin.github.io/My_Portfolio](https://janshafin.github.io/My_Portfolio/) · [janshafin09@gmail.com](mailto:janshafin09@gmail.com) · [+91 63690 56143](tel:+916369056143)

# AGENTS.md — Standing Project Rules for HalalCrypto Compass

## 1. Strict Shariah Allowlist & Negative Constraints
- **ALWAYS** enforce `SHARIAH_ALLOWLIST` strictly across `scripts/daily_update.mjs`, `src/config/shariahAllowlist.ts`, live spot fallback feeds (`src/context/AppContext.tsx`), and interactive tools (`BuyCalculatorTab.tsx`, `LivePriceTicker.tsx`).
- Only these **7** verified Shariah-compliant digital assets are permitted:
  1. `bitcoin` (`BTC`) — Tier 1, SC Malaysia SAC 234th Meeting (20 July 2020)
  2. `ethereum` (`ETH`) — Tier 1, SC Malaysia SAC 234th Meeting (20 July 2020)
  3. `solana` (`SOL`) — Tier 2, SC Malaysia SAC 264th Meeting (12 Jan 2023)
  4. `ripple` (`XRP`) — Tier 2, SC Malaysia SAC 234th Meeting (20 July 2020)
  5. `cardano` (`ADA`) — Tier 2, SC Malaysia SAC 264th Meeting (12 Jan 2023)
  6. `chainlink` (`LINK`) — Tier 2, SC Malaysia SAC 265th Meeting (9 Feb 2023)
  7. `litecoin` (`LTC`) — Tier 2, SC Malaysia SAC 234th Meeting (20 July 2020)
- **NEVER** add, fetch, or suggest meme coins (`DOGE`, `SHIB`, `PEPE`), interest/lending tokens (`AAVE`, `COMP`, `MKR`), gambling tokens, or privacy/unverified coins.
- **NEVER** add leverage calculators, margin trading simulators, futures/perpetuals funding rates, short-selling controls, or interest-bearing staking/APY calculators.

## 2. Investment Academy Integrity
- **NEVER** truncate, abbreviate, or summarize `src/data/academyContent.ts`.
- All 6 modules (Investing vs. Speculating, Warren Buffett's 10 Principles, Investment Methods & Execution Strategies, How to Read Market Analysis, Investor Psychology & 7 Cognitive Biases, and Shariah-Compliant Digital Asset Investing) plus all 3 interactive tools (`DcaSimulator`, `DrawdownCalc`, `BuffettChecklist`) must remain rendered in full.

## 3. Pure Quantitative Math & Automated Testing
- Keep all technical indicator math (`SMA 20/50/200`, `RSI-14`, `Volatility`, `Support/Resistance`, `ATH Drawdown`, and `DCA Zone Score`) pure and deterministic in `src/utils/indicatorsCore.mjs` / `src/utils/indicators.ts`, and spot purchase/break-even math pure and deterministic in `src/utils/purchaseCalcCore.mjs` / `src/utils/purchaseCalc.ts`.
- When wrapping `.mjs` pure math functions in `.ts` files, pass explicit non-optional defaults/casts so strict `tsc -b` builds pass without inference mismatches.
- Maintain 100% passing unit test coverage in `tests/indicators.test.mjs`.

## 4. Verification Workflow After Any Change
After modifying code on this Windows workspace, always use `npm.cmd` (not `npm`, which is blocked by PowerShell `npm.ps1` execution policy) and execute:
1. `node scripts/daily_update.mjs`
2. `npm.cmd test`
3. `npm.cmd run build`
4. Verify every tab visually in `/browser` on both **Desktop (1280px)** and **Mobile (390px)** viewports with zero console errors and zero horizontal overflow.

## 5. Google Antigravity `/automation` Daily Schedule
To schedule autonomous daily updates in Google Antigravity using `/automation`:
- **Timezone & Cadence:** Daily at `08:00 AM` Kuala Lumpur time (`CRON_TZ=Asia/Kuala_Lumpur 0 8 * * *`)
- **Workspace:** `C:\Users\imhak\.gemini\antigravity\scratch\halal-crypto-compass`
- **Execution Command:**
  ```bash
  node scripts/daily_update.mjs && npm test
  ```
- **Optional Static Build & Deployment Step:**
  ```bash
  npm run build
  # Optional if connected to GitHub Pages / Netlify / Vercel:
  # git add public/data reports && git commit -m "chore: daily market update" && git push
  ```

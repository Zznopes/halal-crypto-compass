# Project Specification: HalalCrypto Compass — Automated Daily Shariah Crypto Analysis & Investment Mastery Web App

## 1. Mission
- Autonomous daily scheduled analysis pipeline (`scripts/daily_update.mjs` + Antigravity `/automation`) in **MYR (RM)** and **USD ($)**.
- Strict Shariah compliance: hard-coded allowlist of 7 verified digital assets (`BTC`, `ETH`, `SOL`, `XRP`, `ADA`, `LINK`, `LTC`), spot ownership only, zero leverage/futures/riba/meme coins.
- Complete, unabridged 6-module **Investment Academy** with 3 interactive calculators/checklists.
- Calm, beginner-friendly fintech UI with `(?)` plain-English tooltips, Light & Dark modes, and tabular numeric typography.

## 2. Allowlist Summary
1. Bitcoin (`BTC` / `bitcoin`) — Tier 1 — 234th SAC Meeting (20 July 2020)
2. Ethereum (`ETH` / `ethereum`) — Tier 1 — 234th SAC Meeting (20 July 2020)
3. Solana (`SOL` / `solana`) — Tier 2 — 264th SAC Meeting (12 Jan 2023)
4. XRP (`XRP` / `ripple`) — Tier 2 — 234th SAC Meeting (20 July 2020)
5. Cardano (`ADA` / `cardano`) — Tier 2 — 264th SAC Meeting (12 Jan 2023)
6. Chainlink (`LINK` / `chainlink`) — Tier 2 — 265th SAC Meeting (9 Feb 2023)
7. Litecoin (`LTC` / `litecoin`) — Tier 2 — 234th SAC Meeting (20 July 2020)

## 3. Core Outputs
- `public/data/latest_analysis.json`
- `public/data/history_log.json` (rolling 90-day archive)
- `reports/YYYY-MM-DD.md` (daily Markdown brief)

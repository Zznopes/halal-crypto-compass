# HalalCrypto Compass

**Automated Daily Shariah Crypto Analysis & Investment Mastery Web App**

HalalCrypto Compass is a calm, beginner-friendly, institutional-grade web application that tracks **only** 7 verified Shariah-compliant digital assets (`BTC`, `ETH`, `SOL`, `XRP`, `ADA`, `LINK`, `LTC`) in **MYR (RM)** and **USD ($)**, computes transparent daily technical & valuation indicators without requiring paid API keys, and teaches timeless value-investing and Islamic finance mastery.

---

## Features

- **Autonomous Daily Analysis Engine (`scripts/daily_update.mjs`):** Fetches free public market data from CoinGecko and the Alternative.me Fear & Greed Index, calculates `SMA 20/50/200`, Wilder `RSI-14`, 30d/90d `Support & Resistance`, 30d annualized `Volatility`, `ATH Drawdown`, and a transparent 0–100 **Shariah DCA Zone Score**, saving snapshots to `public/data/latest_analysis.json`, rolling history to `public/data/history_log.json`, and daily reports to `reports/YYYY-MM-DD.md`.
- **Strict Shariah Guardrails:** Enforces spot-only analysis across an explicit 7-coin allowlist aligned with Securities Commission Malaysia Shariah Advisory Council (SAC) rulings. Zero leverage, zero margin/futures, zero *riba* yield calculators, and zero meme/gambling tokens.
- **5-Tab Fintech Interface (MYR & USD + Light & Dark Mode):**
  1. **Overview & Daily Brief:** Today's plain-English market summary, semi-circle Fear & Greed gauge with Buffett contrarian lens, and 7-coin Halal Watchlist Grid.
  2. **Coin Deep-Dive Analysis:** 90-day interactive chart with toggleable `SMA 20/50/200` and `Support/Resistance` overlays, RSI spectrum bar, supply scarcity stats, 4-part DCA Zone Score breakdown, and a **3-Tranche Laddered Maker Limit Order Planner**.
  3. **Shariah Compliance Hub:** Official SC Malaysia SAC ruling table, *Riba / Gharar / Maysir* exclusion guide, and an interactive **Crypto Zakat Estimator** (85g Gold *Nisab* & 2.5% calculation).
  4. **Investment Academy:** Complete, unabridged 6-module curriculum covering Benjamin Graham, Warren Buffett's 10 Principles, DCA & execution strategies, technical literacy, cognitive biases, and Islamic digital asset investing—paired with an interactive **DCA & Compounding Simulator**, **Drawdown Recovery Calculator**, and **10-Point Pre-Buy Buffett & Shariah Checklist**.
  5. **Daily Automation & Logs:** Pipeline sync status, live browser spot-price refresh, 90-day historical snapshot table, downloadable daily Markdown brief, and `/automation` setup guide.

---

## Quick Start

```bash
# 1. Install dependencies (Node.js 22+ required)
npm install

# 2. Fetch live daily market data & generate JSON + Markdown report
npm run daily-update

# 3. Run unit tests (indicators, DCA score, and Shariah allowlist enforcement)
npm test

# 4. Start local development server
npm run dev

# 5. Build production bundle
npm run build
```

---

## 24/7 Cloud Hosting & Mobile Phone App (GitHub Pages + Actions)

This repository includes `.github/workflows/deploy-and-daily-sync.yml` for **100% free 24/7 hosting and automated daily updates** (no PC required):

1. **Automatic Live Deployment:** Every push to `main` runs `npm test` and `npm run build` and deploys `dist/` to **GitHub Pages** (`https://<your-github-username>.github.io/halal-crypto-compass/`).
2. **Automatic Daily 08:00 AM MYT Updates:** Every day at `00:00 UTC` (`08:00 AM` Malaysia Time), GitHub Actions runs `node scripts/daily_update.mjs && npm test`, commits the new `public/data/latest_analysis.json`, `public/data/history_log.json`, and `reports/YYYY-MM-DD.md`, and redeploys the live site automatically.
3. **Install on Your Phone (iPhone & Android):**
   - **iPhone (Safari):** Open your live GitHub Pages URL → tap **Share** → tap **Add to Home Screen**.
   - **Android (Chrome):** Open your live GitHub Pages URL → tap the **⋮ menu** → tap **Add to Home screen / Install app**.

---

## Scheduling Local Daily Runs with Google Antigravity `/automation`

1. Open Google Antigravity in this workspace (`halal-crypto-compass`) and run `/automation`.
2. Configure the schedule:
   - **Cadence:** Daily at **08:00 AM** Malaysia Time (`CRON_TZ=Asia/Kuala_Lumpur 0 8 * * *`)
   - **Command:** `node scripts/daily_update.mjs && npm test`
   - **Optional Build / Git Push Step (for static hosting on GitHub Pages, Netlify, or Vercel):**
     ```bash
     npm run build
     git add public/data reports && git commit -m "chore: daily market update" && git push
     ```
3. Between daily 08:00 AM runs, click **"Refresh Live Spot Prices"** in the top navigation bar to pull fresh CoinGecko MYR & USD spot prices directly in the browser.

---

## Educational Disclaimer

All market data, technical indicators, DCA zone scores, Zakat estimates, and educational modules are for informational and educational purposes only and do not constitute licensed financial advice or a formal religious fatwa. Users must verify ongoing Shariah compliance with official regulatory lists (such as the Securities Commission Malaysia SAC) and consult qualified financial and Shariah advisors before investing.

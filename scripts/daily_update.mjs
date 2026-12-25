#!/usr/bin/env node
/**
 * HalalCrypto Compass — Autonomous Daily Analysis Engine
 *
 * Fetches free public market data (no API keys required) strictly for the 7
 * SC Malaysia SAC Shariah-compliant coins, computes technical & valuation
 * indicators in USD and MYR, and writes:
 *   1. public/data/latest_analysis.json
 *   2. public/data/history_log.json (rolling 90-day archive)
 *   3. reports/YYYY-MM-DD.md (human-readable daily Markdown brief)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SHARIAH_ALLOWLIST,
  ALLOWED_COIN_IDS,
  assertAllowedCoinId,
  filterStrictlyAllowedCoins,
} from '../src/config/shariahAllowlistCore.mjs';

import {
  calculateSMA,
  classifyTrendRegime,
  calculateRSI14,
  classifyRsiZone,
  calculateSupportResistance,
  calculateVolatility30d,
  classifyVolatility,
  calculateAthDrawdown,
  calculateDcaScore,
  getBuffettSentimentLens,
} from '../src/utils/indicatorsCore.mjs';

import {
  clampFiniteNumber,
  sanitizePlainText,
} from '../src/utils/securityCore.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PUBLIC_DATA_DIR = path.join(ROOT_DIR, 'public', 'data');
const REPORTS_DIR = path.join(ROOT_DIR, 'reports');
const LATEST_JSON_PATH = path.join(PUBLIC_DATA_DIR, 'latest_analysis.json');
const HISTORY_JSON_PATH = path.join(PUBLIC_DATA_DIR, 'history_log.json');

const REQUEST_HEADERS = {
  Accept: 'application/json',
  'User-Agent': 'HalalCryptoCompass/1.0 (Educational-Shariah-Analysis)',
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function roundTo(val, decimals = 2) {
  if (!Number.isFinite(val)) return 0;
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

function getKualaLumpurNow() {
  const now = new Date();
  // Asia/Kuala_Lumpur is fixed UTC+08:00 (no DST)
  const klMs = now.getTime() + 8 * 60 * 60 * 1000;
  const klDate = new Date(klMs);
  const yyyy = klDate.getUTCFullYear();
  const mm = String(klDate.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(klDate.getUTCDate()).padStart(2, '0');
  const hh = String(klDate.getUTCHours()).padStart(2, '0');
  const min = String(klDate.getUTCMinutes()).padStart(2, '0');
  const ss = String(klDate.getUTCSeconds()).padStart(2, '0');
  return {
    dateStr: `${yyyy}-${mm}-${dd}`,
    isoStr: `${yyyy}-${mm}-${dd}T${hh}:${min}:${ss}+08:00`,
  };
}

function formatDateUtc(timestampMs) {
  const d = new Date(timestampMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function fmtUsd(n) {
  if (!Number.isFinite(n)) return '$0.00';
  const digits = n >= 1000 ? 0 : n >= 1 ? 2 : 4;
  return (
    '$' +
    n.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
  );
}

function fmtMyr(n) {
  if (!Number.isFinite(n)) return 'RM 0.00';
  const digits = n >= 1000 ? 0 : n >= 1 ? 2 : 4;
  return (
    'RM ' +
    n.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
  );
}

async function fetchJsonWithRetry(url, label, backoffMs = 22000) {
  const started = Date.now();
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: REQUEST_HEADERS,
        signal: AbortSignal.timeout(15000),
      });
      if (res.status === 429 && attempt < 3) {
        const retryAfterSec = Number(res.headers.get('retry-after'));
        const waitMs =
          Number.isFinite(retryAfterSec) && retryAfterSec > 0
            ? Math.min((retryAfterSec + 2) * 1000, 68000)
            : backoffMs * attempt;
        console.warn(`[WARN] HTTP 429 on ${label}. Waiting ${waitMs}ms for rate-limit window reset...`);
        await sleep(waitMs);
        continue;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText} for ${label}`);
      }
      const data = await res.json();
      return { data, latencyMs: Date.now() - started };
    } catch (err) {
      if (attempt === 1) {
        console.warn(`[WARN] Transient error on ${label}: ${err.message}. Retrying in ${backoffMs}ms...`);
        await sleep(backoffMs);
      } else {
        throw err;
      }
    }
  }
  throw new Error(`Failed to fetch ${label}`);
}

async function readExistingJson(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function deduplicateDailySeries(rawPrices) {
  const byDate = new Map();
  for (const pair of rawPrices) {
    if (!Array.isArray(pair) || pair.length < 2) continue;
    const [ts, price] = pair;
    if (!Number.isFinite(ts) || !Number.isFinite(price) || price <= 0) continue;
    const dateKey = formatDateUtc(ts);
    byDate.set(dateKey, { date: dateKey, priceUsd: price });
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function buildPlainEnglishCoinSummary(coin, usdToMyr) {
  const pctFromSma200 =
    coin.indicators.sma200 > 0
      ? ((coin.priceUsd - coin.indicators.sma200) / coin.indicators.sma200) * 100
      : 0;
  const smaDir = pctFromSma200 >= 0 ? 'above' : 'below';
  const absSmaPct = Math.abs(pctFromSma200).toFixed(1);

  return `${coin.name} (${coin.symbol}) trades at ${fmtMyr(coin.priceMyr)} (${fmtUsd(
    coin.priceUsd
  )}), sitting ${absSmaPct}% ${smaDir} its 200-day moving average in a "${
    coin.indicators.trendRegime
  }" regime. Its 14-day RSI reads ${coin.indicators.rsi14.toFixed(1)} (${
    coin.indicators.rsiLabel
  }), yielding a Shariah DCA Zone Score of ${coin.dcaScore.total}/100 (${
    coin.dcaScore.zone
  }). Nearest 30-day support sits near ${fmtMyr(
    coin.indicators.support1Usd * usdToMyr
  )} (${fmtUsd(coin.indicators.support1Usd)}).`;
}

function buildExecutiveSummary(coins, sentiment, usdToMyr) {
  const btc = coins.find((c) => c.id === 'bitcoin') || coins[0];
  const sortedByDca = [...coins].sort((a, b) => b.dcaScore.total - a.dcaScore.total);
  const strongestDca = sortedByDca[0];
  const mostExtended = [...coins].sort(
    (a, b) => b.indicators.rsi14 - a.indicators.rsi14
  )[0];

  const btcSmaDiff =
    btc.indicators.sma200 > 0
      ? ((btc.priceUsd - btc.indicators.sma200) / btc.indicators.sma200) * 100
      : 0;
  const btcSmaRelation =
    btcSmaDiff >= 0
      ? `${btcSmaDiff.toFixed(1)}% above`
      : `${Math.abs(btcSmaDiff).toFixed(1)}% below`;

  let headlineVerb = 'Consolidates';
  if (btc.change24h >= 3) headlineVerb = 'Advances';
  else if (btc.change24h <= -3) headlineVerb = 'Pulls Back';

  const headline = `Bitcoin ${headlineVerb} at ${fmtMyr(btc.priceMyr)} (${fmtUsd(
    btc.priceUsd
  )}) Amid ${sentiment.fearGreedLabel} Market Sentiment`;

  const bulletInsights = [
    `Bitcoin (${btc.symbol}) trades at ${fmtMyr(btc.priceMyr)} (${fmtUsd(
      btc.priceUsd
    )}), sitting ${btcSmaRelation} its 200-day moving average (${fmtUsd(
      btc.indicators.sma200
    )}) with RSI-14 at ${btc.indicators.rsi14.toFixed(1)} and 30-day support at ${fmtMyr(
      btc.indicators.support1Usd * usdToMyr
    )}.`,
    `Market emotion registers ${sentiment.fearGreedValue}/100 (${sentiment.fearGreedLabel}) on the Crypto Fear & Greed Index, with USD/MYR implied at RM ${usdToMyr.toFixed(
      4
    )} per US dollar.`,
    `Strongest DCA Zone Score today: ${strongestDca.name} (${strongestDca.symbol}) at ${
      strongestDca.dcaScore.total
    }/100 — "${strongestDca.dcaScore.zone}" (RSI ${strongestDca.indicators.rsi14.toFixed(
      1
    )}, ATH drawdown ${strongestDca.athDrawdownPct.toFixed(1)}%).`,
    `Highest momentum / warmest RSI today: ${mostExtended.name} (${
      mostExtended.symbol
    }) with RSI-14 at ${mostExtended.indicators.rsi14.toFixed(
      1
    )} (${mostExtended.indicators.rsiLabel}) and a DCA Zone Score of ${
      mostExtended.dcaScore.total
    }/100.`,
  ];

  return { headline, bulletInsights };
}

function generateDailyMarkdownReport(snapshot) {
  const {
    generatedAt,
    usdToMyr,
    dataStatus,
    marketSentiment,
    executiveSummary,
    coins,
  } = snapshot;

  const lines = [
    `# HalalCrypto Compass — Daily Shariah Market Brief`,
    ``,
    `- **Generated At:** ${generatedAt} (\`Asia/Kuala_Lumpur\`)`,
    `- **Data Feed Status:** \`${dataStatus}\``,
    `- **USD / MYR Spot Rate:** \`1 USD = RM ${usdToMyr.toFixed(4)}\``,
    `- **Scope:** Strict 7-Coin SC Malaysia SAC Shariah Allowlist (Spot Ownership Only)`,
    ``,
    `---`,
    ``,
    `## 1. Executive Summary`,
    ``,
    `### ${executiveSummary.headline}`,
    ``,
    ...executiveSummary.bulletInsights.map((b) => `- ${b}`),
    ``,
    `---`,
    ``,
    `## 2. Market Sentiment & Contrarian Lens`,
    ``,
    `- **Crypto Fear & Greed Index:** **${marketSentiment.fearGreedValue} / 100 (${marketSentiment.fearGreedLabel})**`,
    `- **7-Day Trend (Oldest → Today):** ${marketSentiment.sevenDayTrend.join(' → ')}`,
    `- **Warren Buffett Behavioral Reminder:** ${marketSentiment.buffettLens}`,
    ``,
    `---`,
    ``,
    `## 3. Shariah Watchlist Valuation & Technical Snapshot`,
    ``,
    `| Coin | Price (MYR) | Price (USD) | 24h | 7d | RSI-14 | Trend Regime | DCA Score | DCA Zone |`,
    `|---|---:|---:|---:|---:|---:|---|---:|---|`,
    ...coins.map(
      (c) =>
        `| **${c.name} (${c.symbol})** | ${fmtMyr(c.priceMyr)} | ${fmtUsd(
          c.priceUsd
        )} | ${c.change24h >= 0 ? '+' : ''}${c.change24h.toFixed(2)}% | ${
          c.change7d >= 0 ? '+' : ''
        }${c.change7d.toFixed(2)}% | ${c.indicators.rsi14.toFixed(1)} | ${
          c.indicators.trendRegime
        } | **${c.dcaScore.total}/100** | ${c.dcaScore.zone} |`
    ),
    ``,
    `---`,
    ``,
    `## 4. Per-Coin Plain-English Notes`,
    ``,
    ...coins.flatMap((c) => [
      `### ${c.name} (${c.symbol}) — *${c.tier}*`,
      `- **Regulatory Reference:** ${c.shariahStatus}`,
      `- **Analysis:** ${c.plainEnglishSummary}`,
      `- **Key Levels:** Support 1: ${fmtMyr(c.indicators.support1Usd * usdToMyr)} (${fmtUsd(
        c.indicators.support1Usd
      )}) | Support 2: ${fmtMyr(c.indicators.support2Usd * usdToMyr)} (${fmtUsd(
        c.indicators.support2Usd
      )}) | Resistance 1: ${fmtMyr(c.indicators.resistance1Usd * usdToMyr)} (${fmtUsd(
        c.indicators.resistance1Usd
      )})`,
      `- **DCA Breakdown:** RSI (${c.dcaScore.breakdown.rsiPts}/30) + SMA-200 (${c.dcaScore.breakdown.sma200Pts}/25) + Sentiment (${c.dcaScore.breakdown.sentimentPts}/25) + ATH Drawdown (${c.dcaScore.breakdown.drawdownPts}/20) = **${c.dcaScore.total}/100**`,
      ``,
    ]),
    `---`,
    ``,
    `> **Educational Disclaimer:** All market data, technical indicators, DCA zone scores, and educational modules are for informational and educational purposes only and do not constitute licensed financial advice or a formal religious fatwa. Users must verify ongoing Shariah compliance with official regulatory lists (such as the Securities Commission Malaysia SAC) and consult qualified advisors before investing.`,
    ``,
  ];

  return lines.join('\n');
}

async function main() {
  await fs.mkdir(PUBLIC_DATA_DIR, { recursive: true });
  await fs.mkdir(REPORTS_DIR, { recursive: true });

  const { dateStr, isoStr } = getKualaLumpurNow();
  const previousSnapshot = await readExistingJson(LATEST_JSON_PATH);

  // Enforce allowlist before building any external URL
  for (const coin of SHARIAH_ALLOWLIST) {
    assertAllowedCoinId(coin.id);
  }
  const idsParam = ALLOWED_COIN_IDS.join(',');

  let dataStatus = 'live';
  let coingeckoStatus = 'ok';
  let coingeckoLatencyMs = 0;
  let fearGreedStatus = 'ok';
  let fearGreedLatencyMs = 0;

  // 1. Fetch Fear & Greed Index
  let marketSentiment = previousSnapshot?.marketSentiment || {
    fearGreedValue: 50,
    fearGreedLabel: 'Neutral',
    sevenDayTrend: [50, 50, 50, 50, 50, 50, 50],
    buffettLens: getBuffettSentimentLens(50),
  };

  try {
    console.log('[1/4] Fetching Crypto Fear & Greed Index...');
    const fngRes = await fetchJsonWithRetry(
      'https://api.alternative.me/fng/?limit=7',
      'Alternative.me Fear & Greed'
    );
    fearGreedLatencyMs = fngRes.latencyMs;
    const entries = Array.isArray(fngRes.data?.data) ? fngRes.data.data : [];
    if (entries.length > 0) {
      const todayVal = Math.round(
        clampFiniteNumber(entries[0].value, { min: 0, max: 100, fallback: 50 })
      );
      const todayLabel =
        sanitizePlainText(entries[0].value_classification, 32) || 'Neutral';
      const trend = entries
        .slice(0, 7)
        .reverse()
        .map((e) =>
          Math.round(clampFiniteNumber(e.value, { min: 0, max: 100, fallback: 50 }))
        );
      marketSentiment = {
        fearGreedValue: todayVal,
        fearGreedLabel: todayLabel,
        sevenDayTrend: trend,
        buffettLens: getBuffettSentimentLens(todayVal),
      };
    }
  } catch (err) {
    console.warn(`[WARN] Fear & Greed fetch failed, using cached fallback: ${err.message}`);
    fearGreedStatus = 'fallback';
    if (previousSnapshot) dataStatus = 'cached_fallback';
  }

  // 2. Fetch CoinGecko Markets (USD) & Simple Price (MYR + USD)
  let marketsMap = new Map();
  let simplePriceData = {};
  let usdToMyr = previousSnapshot?.usdToMyr || 4.35;

  try {
    console.log('[2/4] Fetching CoinGecko spot & fundamental market metrics (USD & MYR)...');
    const marketsUrl = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${idsParam}&price_change_percentage=24h,7d,30d,1y`;
    const simpleUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${idsParam}&vs_currencies=myr,usd&include_24hr_change=true`;

    const marketsRes = await fetchJsonWithRetry(marketsUrl, 'CoinGecko /coins/markets');
    await sleep(1200);
    const simpleRes = await fetchJsonWithRetry(simpleUrl, 'CoinGecko /simple/price');

    coingeckoLatencyMs = marketsRes.latencyMs + simpleRes.latencyMs;

    const strictlyAllowedMarketRows = filterStrictlyAllowedCoins(
      marketsRes.data,
      (row) => row?.id
    );
    for (const row of strictlyAllowedMarketRows) {
      assertAllowedCoinId(row.id);
      marketsMap.set(row.id, row);
    }

    simplePriceData = simpleRes.data || {};
    const btcSimple = simplePriceData.bitcoin;
    if (btcSimple?.myr > 0 && btcSimple?.usd > 0) {
      usdToMyr = roundTo(btcSimple.myr / btcSimple.usd, 4);
    } else if (simplePriceData.ethereum?.myr > 0 && simplePriceData.ethereum?.usd > 0) {
      usdToMyr = roundTo(
        simplePriceData.ethereum.myr / simplePriceData.ethereum.usd,
        4
      );
    }
  } catch (err) {
    console.warn(`[WARN] CoinGecko spot endpoints failed: ${err.message}`);
    coingeckoStatus = 'fallback';
    dataStatus = 'cached_fallback';
  }

  // If spot completely failed and we already have a previous valid snapshot, preserve it cleanly
  if (marketsMap.size === 0 && previousSnapshot?.coins?.length === 7) {
    console.warn('[FALLBACK] Preserving last valid cached analysis snapshot.');
    const fallbackSnapshot = {
      ...previousSnapshot,
      dataStatus: 'cached_fallback',
      sourceHealth: {
        coingeckoStatus: 'fallback',
        coingeckoLatencyMs,
        fearGreedStatus,
        fearGreedLatencyMs,
      },
    };
    await fs.writeFile(
      LATEST_JSON_PATH,
      JSON.stringify(fallbackSnapshot, null, 2),
      'utf8'
    );
    return;
  }

  // 3. Fetch 220-day daily historical series for each of the 7 allowed coins sequentially
  console.log('[3/4] Fetching 220-day historical daily charts for 7 Shariah-compliant coins...');
  const analyzedCoins = [];

  for (let i = 0; i < SHARIAH_ALLOWLIST.length; i += 1) {
    const allowCoin = SHARIAH_ALLOWLIST[i];
    assertAllowedCoinId(allowCoin.id);

    if (i > 0) {
      await sleep(1500); // Polite 1,500ms courtesy delay between sequential market_chart calls
    }

    const mkt = marketsMap.get(allowCoin.id);
    const simple = simplePriceData[allowCoin.id] || {};
    const prevCoin = previousSnapshot?.coins?.find((c) => c.id === allowCoin.id);

    let dailySeries = [];
    try {
      const chartUrl = `https://api.coingecko.com/api/v3/coins/${allowCoin.id}/market_chart?vs_currency=usd&days=220&interval=daily`;
      const chartRes = await fetchJsonWithRetry(
        chartUrl,
        `CoinGecko market_chart (${allowCoin.symbol})`
      );
      dailySeries = deduplicateDailySeries(chartRes.data?.prices || []);
      console.log(
        `  -> ${allowCoin.symbol}: ${dailySeries.length} daily closes loaded.`
      );
    } catch (err) {
      console.warn(
        `[WARN] Historical chart failed for ${allowCoin.symbol}, attempting cached history fallback: ${err.message}`
      );
      coingeckoStatus = 'degraded';
      if (prevCoin?.history90d?.length) {
        dailySeries = prevCoin.history90d.map((h) => ({
          date: h.date,
          priceUsd: h.priceUsd,
        }));
        dataStatus = 'cached_fallback';
      }
    }

    const priceUsd = Number(
      mkt?.current_price ??
        simple?.usd ??
        dailySeries[dailySeries.length - 1]?.priceUsd ??
        prevCoin?.priceUsd ??
        0
    );
    const priceMyr = Number(
      simple?.myr ?? roundTo(priceUsd * usdToMyr, priceUsd >= 100 ? 2 : 4)
    );

    // Ensure today's latest spot price is reflected at the tail of the daily series
    if (dailySeries.length > 0 && priceUsd > 0) {
      const lastEntry = dailySeries[dailySeries.length - 1];
      if (lastEntry.date === dateStr) {
        lastEntry.priceUsd = priceUsd;
      } else {
        dailySeries.push({ date: dateStr, priceUsd });
      }
    }

    const closingPrices = dailySeries.map((d) => d.priceUsd);

    const sma20 = roundTo(
      calculateSMA(closingPrices, 20) ??
        calculateSMA(closingPrices, closingPrices.length) ??
        priceUsd,
      priceUsd >= 10 ? 2 : 4
    );
    const sma50 = roundTo(
      calculateSMA(closingPrices, 50) ??
        calculateSMA(closingPrices, closingPrices.length) ??
        priceUsd,
      priceUsd >= 10 ? 2 : 4
    );
    const sma200 = roundTo(
      calculateSMA(closingPrices, 200) ??
        prevCoin?.indicators?.sma200 ??
        calculateSMA(closingPrices, closingPrices.length) ??
        priceUsd,
      priceUsd >= 10 ? 2 : 4
    );

    const rsi14 = calculateRSI14(closingPrices, 14);
    const rsiLabel = classifyRsiZone(rsi14);
    const trendRegime = classifyTrendRegime(priceUsd, sma50, sma200);
    const volatility30dPct = calculateVolatility30d(closingPrices);
    const volatilityCategory = classifyVolatility(volatility30dPct);
    const sr = calculateSupportResistance(closingPrices);

    const athUsd = Number(mkt?.ath ?? prevCoin?.athUsd ?? Math.max(priceUsd, ...closingPrices));
    const athDrawdownPct = calculateAthDrawdown(priceUsd, athUsd);

    const dcaScore = calculateDcaScore({
      rsi14,
      price: priceUsd,
      sma200,
      fearGreedValue: marketSentiment.fearGreedValue,
      athDrawdownPct,
    });

    // Build rolling 90-day history with moving average overlays
    const startIdx = Math.max(0, dailySeries.length - 90);
    const history90d = [];
    const dec = priceUsd >= 10 ? 2 : 4;
    for (let idx = startIdx; idx < dailySeries.length; idx += 1) {
      const prefixPrices = closingPrices.slice(0, idx + 1);
      const pSma20 = calculateSMA(prefixPrices, 20);
      const pSma50 = calculateSMA(prefixPrices, 50);
      const pSma200 = calculateSMA(prefixPrices, 200);
      history90d.push({
        date: dailySeries[idx].date,
        priceUsd: roundTo(dailySeries[idx].priceUsd, dec),
        sma20: pSma20 !== null ? roundTo(pSma20, dec) : null,
        sma50: pSma50 !== null ? roundTo(pSma50, dec) : null,
        sma200: pSma200 !== null ? roundTo(pSma200, dec) : null,
      });
    }

    const coinObj = {
      id: allowCoin.id,
      symbol: allowCoin.symbol,
      name: allowCoin.name,
      tier: allowCoin.tier,
      shariahStatus: allowCoin.shariahStatus,
      priceUsd: roundTo(priceUsd, dec),
      priceMyr: roundTo(priceMyr, dec),
      change24h: roundTo(
        Number(
          mkt?.price_change_percentage_24h_in_currency ??
            mkt?.price_change_percentage_24h ??
            simple?.usd_24h_change ??
            0
        ),
        2
      ),
      change7d: roundTo(
        Number(mkt?.price_change_percentage_7d_in_currency ?? 0),
        2
      ),
      change30d: roundTo(
        Number(mkt?.price_change_percentage_30d_in_currency ?? 0),
        2
      ),
      change1y:
        mkt?.price_change_percentage_1y_in_currency !== null &&
        mkt?.price_change_percentage_1y_in_currency !== undefined
          ? roundTo(Number(mkt.price_change_percentage_1y_in_currency), 2)
          : null,
      marketCapUsd: Math.round(Number(mkt?.market_cap ?? prevCoin?.marketCapUsd ?? 0)),
      volume24hUsd: Math.round(Number(mkt?.total_volume ?? prevCoin?.volume24hUsd ?? 0)),
      circulatingSupply: Math.round(
        Number(mkt?.circulating_supply ?? prevCoin?.circulatingSupply ?? 0)
      ),
      maxSupply:
        mkt?.max_supply !== null && mkt?.max_supply !== undefined
          ? Math.round(Number(mkt.max_supply))
          : allowCoin.id === 'bitcoin'
          ? 21000000
          : allowCoin.id === 'litecoin'
          ? 84000000
          : null,
      athUsd: roundTo(athUsd, dec),
      athDrawdownPct,
      indicators: {
        sma20,
        sma50,
        sma200,
        rsi14,
        rsiLabel,
        trendRegime,
        volatility30dPct,
        volatilityCategory,
        support1Usd: roundTo(sr.support1Usd, dec),
        support2Usd: roundTo(sr.support2Usd, dec),
        resistance1Usd: roundTo(sr.resistance1Usd, dec),
        resistance2Usd: roundTo(sr.resistance2Usd, dec),
      },
      dcaScore,
      plainEnglishSummary: '',
      history90d,
    };

    coinObj.plainEnglishSummary = buildPlainEnglishCoinSummary(coinObj, usdToMyr);
    analyzedCoins.push(coinObj);
  }

  // Final safety check: strictly 7 allowlisted coins
  if (analyzedCoins.length !== 7) {
    throw new Error(`Expected 7 allowlisted coins, got ${analyzedCoins.length}`);
  }
  for (const c of analyzedCoins) {
    assertAllowedCoinId(c.id);
  }

  const executiveSummary = buildExecutiveSummary(
    analyzedCoins,
    marketSentiment,
    usdToMyr
  );

  const reportFilename = `${dateStr}.md`;
  const snapshot = {
    generatedAt: isoStr,
    timezone: 'Asia/Kuala_Lumpur',
    usdToMyr,
    dataStatus,
    sourceHealth: {
      coingeckoStatus,
      coingeckoLatencyMs,
      fearGreedStatus,
      fearGreedLatencyMs,
    },
    marketSentiment,
    executiveSummary,
    reportFilename,
    dailyReportMarkdown: '',
    coins: analyzedCoins,
  };

  const markdownReport = generateDailyMarkdownReport(snapshot);
  snapshot.dailyReportMarkdown = markdownReport;

  // 4. Write outputs to disk
  console.log('[4/4] Writing latest_analysis.json, history_log.json, and daily Markdown brief...');
  await fs.writeFile(LATEST_JSON_PATH, JSON.stringify(snapshot, null, 2), 'utf8');

  const reportPath = path.join(REPORTS_DIR, reportFilename);
  await fs.writeFile(reportPath, markdownReport, 'utf8');

  // Update rolling 90-day history_log.json
  const existingHistory = (await readExistingJson(HISTORY_JSON_PATH)) || [];
  const btcCoin = analyzedCoins.find((c) => c.id === 'bitcoin');
  const ethCoin = analyzedCoins.find((c) => c.id === 'ethereum');
  const topDca = [...analyzedCoins].sort(
    (a, b) => b.dcaScore.total - a.dcaScore.total
  )[0];

  const todayLogEntry = {
    date: dateStr,
    generatedAt: isoStr,
    dataStatus,
    usdToMyr,
    fearGreedValue: marketSentiment.fearGreedValue,
    fearGreedLabel: marketSentiment.fearGreedLabel,
    btcPriceUsd: btcCoin?.priceUsd ?? 0,
    btcPriceMyr: btcCoin?.priceMyr ?? 0,
    ethPriceUsd: ethCoin?.priceUsd ?? 0,
    ethPriceMyr: ethCoin?.priceMyr ?? 0,
    topDcaCoinSymbol: topDca?.symbol ?? 'BTC',
    topDcaScore: topDca?.dcaScore?.total ?? 0,
    reportFilename,
  };

  const filteredHistory = Array.isArray(existingHistory)
    ? existingHistory.filter((item) => item?.date !== dateStr)
    : [];
  const updatedHistory = [todayLogEntry, ...filteredHistory]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 90);

  await fs.writeFile(
    HISTORY_JSON_PATH,
    JSON.stringify(updatedHistory, null, 2),
    'utf8'
  );

  console.log(
    `[SUCCESS] Daily analysis complete (${dataStatus}). Saved:\n  - ${LATEST_JSON_PATH}\n  - ${HISTORY_JSON_PATH}\n  - ${reportPath}`
  );
}

main().catch((err) => {
  console.error('[FATAL] daily_update.mjs failed:', err);
  process.exit(1);
});

/**
 * Pure Runtime Input Validation, Deserialization & Sanitization Helpers
 * Shared across scripts/daily_update.mjs, React frontend, and tests/indicators.test.mjs.
 * Zero external dependencies. Strictly enforces the 7-coin SHARIAH_ALLOWLIST.
 */

import {
  SHARIAH_ALLOWLIST,
  isAllowedCoinId,
} from '../config/shariahAllowlistCore.mjs';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_FINITE_AMOUNT = 1e12;
const MAX_COINS_BALANCE = 1e9;
const MAX_PURCHASES_PER_COIN = 200;
const MAX_SWING_TRADES = 50;
const MAX_PRICE_ALERTS = 25;
const MAX_HISTORY_ENTRIES = 90;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const REPORT_FILENAME_RE = /^\d{4}-\d{2}-\d{2}\.md$/;
const VALID_PORTIONS = new Set(['25%', '50%', '100%']);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function safeJsonParse(rawJson) {
  if (typeof rawJson !== 'string') return null;
  if (rawJson.length === 0 || rawJson.length > 2_000_000) return null;
  try {
    return JSON.parse(rawJson);
  } catch {
    return null;
  }
}

export function sanitizeFiniteNumber(
  value,
  { min = 0, max = MAX_FINITE_AMOUNT, fallback = 0 } = {}
) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    return fallback;
  }
  return num;
}

export function clampFiniteNumber(
  value,
  { min = 0, max = MAX_FINITE_AMOUNT, fallback = 0 } = {}
) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, num));
}

export function sanitizePlainText(value, maxLength = 80) {
  if (typeof value !== 'string') return '';
  const cleaned = value
    // Strip ASCII control characters (including CR/LF/NUL/TAB)
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1F\x7F]+/g, ' ')
    // Strip angle brackets and markdown link injection characters
    .replace(/[<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const limit = Number.isFinite(maxLength) && maxLength > 0 ? Math.floor(maxLength) : 80;
  return cleaned.slice(0, limit);
}

export function sanitizeReportFilename(value, fallbackDate = 'daily-report') {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (REPORT_FILENAME_RE.test(trimmed)) {
      return trimmed;
    }
  }
  if (typeof fallbackDate === 'string') {
    const dateTrimmed = fallbackDate.trim().slice(0, 10);
    if (ISO_DATE_RE.test(dateTrimmed)) {
      return `${dateTrimmed}.md`;
    }
  }
  return 'daily-report.md';
}

export function createSafeId(prefix = 'id') {
  const safePrefix = sanitizePlainText(prefix, 16).replace(/[^a-zA-Z0-9_-]/g, '') || 'id';
  try {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
      return `${safePrefix}_${globalThis.crypto.randomUUID()}`;
    }
  } catch {
    // fallback below
  }
  return `${safePrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function createEmptyPurchasesMap() {
  return {
    bitcoin: [],
    ethereum: [],
    solana: [],
    ripple: [],
    cardano: [],
    chainlink: [],
    litecoin: [],
  };
}

function normalizeIsoTimestamp(value) {
  if (typeof value === 'string' && value.length >= 10 && value.length <= 40) {
    const ms = Date.parse(value);
    if (Number.isFinite(ms)) {
      return new Date(ms).toISOString();
    }
  }
  return new Date().toISOString();
}

export function parseSafePurchasesMap(rawJson) {
  const empty = createEmptyPurchasesMap();
  const parsed = safeJsonParse(rawJson);
  if (!isPlainObject(parsed)) return empty;

  for (const cfg of SHARIAH_ALLOWLIST) {
    const coinId = cfg.id;
    if (FORBIDDEN_KEYS.has(coinId) || !Object.prototype.hasOwnProperty.call(parsed, coinId)) {
      continue;
    }
    const list = parsed[coinId];
    if (!Array.isArray(list)) continue;

    const validEntries = [];
    for (const rawEntry of list) {
      if (validEntries.length >= MAX_PURCHASES_PER_COIN) break;
      if (!isPlainObject(rawEntry)) continue;

      const amount = sanitizeFiniteNumber(rawEntry.amount, {
        min: 1e-12,
        max: MAX_COINS_BALANCE,
        fallback: 0,
      });
      const unitRate = sanitizeFiniteNumber(rawEntry.unitRate, {
        min: 1e-12,
        max: MAX_FINITE_AMOUNT,
        fallback: 0,
      });
      const totalSpent = sanitizeFiniteNumber(rawEntry.totalSpent, {
        min: 1e-12,
        max: MAX_FINITE_AMOUNT,
        fallback: 0,
      });

      if (amount <= 0 || unitRate <= 0 || totalSpent <= 0) continue;

      const currency = rawEntry.currency === 'USD' ? 'USD' : 'MYR';
      const buyFeePct = clampFiniteNumber(rawEntry.buyFeePct, {
        min: 0,
        max: 20,
        fallback: 0,
      });
      const id =
        sanitizePlainText(String(rawEntry.id ?? ''), 64) || createSafeId('buy');
      const note = sanitizePlainText(rawEntry.note ?? '', 40) || undefined;
      const createdAt = normalizeIsoTimestamp(rawEntry.createdAt);

      validEntries.push({
        id,
        coinId,
        currency,
        amount,
        unitRate,
        totalSpent,
        buyFeePct,
        ...(note ? { note } : {}),
        createdAt,
      });
    }

    empty[coinId] = validEntries;
  }

  return empty;
}

function sanitizeSwingPortfolio(rawPortfolio, coinId) {
  if (!isPlainObject(rawPortfolio)) return null;

  const startingCoins = sanitizeFiniteNumber(
    rawPortfolio.startingCoins ?? rawPortfolio.startingBtc,
    { min: 1e-12, max: MAX_COINS_BALANCE, fallback: 0 }
  );
  if (startingCoins <= 0) return null;

  const currentCoinsRaw =
    rawPortfolio.currentCoins !== undefined || rawPortfolio.currentBtc !== undefined
      ? rawPortfolio.currentCoins ?? rawPortfolio.currentBtc
      : startingCoins;
  const currentCoins = clampFiniteNumber(currentCoinsRaw, {
    min: 0,
    max: MAX_COINS_BALANCE,
    fallback: startingCoins,
  });
  const virtualCashUsd = clampFiniteNumber(rawPortfolio.virtualCashUsd, {
    min: 0,
    max: MAX_FINITE_AMOUNT,
    fallback: 0,
  });
  const feePercent = clampFiniteNumber(rawPortfolio.feePercent, {
    min: 0,
    max: 20,
    fallback: 0,
  });
  const cashPoolAvgNetSellPriceUsd = clampFiniteNumber(
    rawPortfolio.cashPoolAvgNetSellPriceUsd,
    { min: 0, max: MAX_FINITE_AMOUNT, fallback: 0 }
  );
  const wins = Math.trunc(
    clampFiniteNumber(rawPortfolio.wins, { min: 0, max: 100000, fallback: 0 })
  );
  const completedCycles = Math.trunc(
    clampFiniteNumber(rawPortfolio.completedCycles, {
      min: 0,
      max: 100000,
      fallback: 0,
    })
  );

  return {
    startingCoins,
    currentCoins,
    virtualCashUsd,
    feePercent,
    cashPoolAvgNetSellPriceUsd,
    wins: Math.min(wins, completedCycles),
    completedCycles,
    ...(coinId === 'bitcoin'
      ? { startingBtc: startingCoins, currentBtc: currentCoins }
      : {}),
  };
}

function sanitizeSwingTrades(rawTrades) {
  if (!Array.isArray(rawTrades)) return [];
  const valid = [];

  for (const rawTrade of rawTrades) {
    if (valid.length >= MAX_SWING_TRADES) break;
    if (!isPlainObject(rawTrade)) continue;

    const type = rawTrade.type === 'SELL' || rawTrade.type === 'BUY' ? rawTrade.type : null;
    const portion =
      typeof rawTrade.portion === 'string' && VALID_PORTIONS.has(rawTrade.portion)
        ? rawTrade.portion
        : null;
    if (!type || !portion) continue;

    const priceUsd = sanitizeFiniteNumber(rawTrade.priceUsd, {
      min: 1e-12,
      max: MAX_FINITE_AMOUNT,
      fallback: 0,
    });
    const coinAmount = sanitizeFiniteNumber(rawTrade.coinAmount, {
      min: 1e-12,
      max: MAX_COINS_BALANCE,
      fallback: 0,
    });
    const usdValue = sanitizeFiniteNumber(rawTrade.usdValue, {
      min: 1e-12,
      max: MAX_FINITE_AMOUNT,
      fallback: 0,
    });
    if (priceUsd <= 0 || coinAmount <= 0 || usdValue <= 0) continue;

    const feePercent = clampFiniteNumber(rawTrade.feePercent, {
      min: 0,
      max: 20,
      fallback: 0,
    });
    const id = sanitizePlainText(String(rawTrade.id ?? ''), 64) || createSafeId('sim');
    const timestamp = normalizeIsoTimestamp(rawTrade.timestamp);

    const cycleOutcome =
      rawTrade.cycleOutcome === 'WIN' || rawTrade.cycleOutcome === 'LOSS'
        ? rawTrade.cycleOutcome
        : undefined;
    const cycleCoinDelta = Number.isFinite(Number(rawTrade.cycleCoinDelta))
      ? clampFiniteNumber(rawTrade.cycleCoinDelta, {
          min: -MAX_COINS_BALANCE,
          max: MAX_COINS_BALANCE,
          fallback: 0,
        })
      : undefined;

    valid.push({
      id,
      timestamp,
      type,
      portion,
      priceUsd,
      coinAmount,
      usdValue,
      feePercent,
      ...(cycleOutcome ? { cycleOutcome } : {}),
      ...(cycleCoinDelta !== undefined ? { cycleCoinDelta } : {}),
    });
  }

  return valid;
}

export function parseSafeSwingState(rawJson) {
  const parsed = safeJsonParse(rawJson);
  if (!isPlainObject(parsed)) return {};

  // Legacy single-BTC format support
  if (
    Object.prototype.hasOwnProperty.call(parsed, 'simPortfolio') &&
    isPlainObject(parsed.simPortfolio)
  ) {
    const cleanPortfolio = sanitizeSwingPortfolio(parsed.simPortfolio, 'bitcoin');
    if (!cleanPortfolio) return {};
    return {
      bitcoin: {
        simPortfolio: cleanPortfolio,
        simTrades: sanitizeSwingTrades(parsed.simTrades),
      },
    };
  }

  const result = {};
  for (const cfg of SHARIAH_ALLOWLIST) {
    const coinId = cfg.id;
    if (FORBIDDEN_KEYS.has(coinId) || !Object.prototype.hasOwnProperty.call(parsed, coinId)) {
      continue;
    }
    const item = parsed[coinId];
    if (!isPlainObject(item)) continue;
    const cleanPortfolio = sanitizeSwingPortfolio(item.simPortfolio, coinId);
    if (!cleanPortfolio) continue;

    result[coinId] = {
      simPortfolio: cleanPortfolio,
      simTrades: sanitizeSwingTrades(item.simTrades),
    };
  }

  return result;
}

export function parseSafeAcademyProgress(rawJson, validModuleIds = []) {
  const parsed = safeJsonParse(rawJson);
  if (!Array.isArray(parsed) || !Array.isArray(validModuleIds)) return [];

  const allowedSet = new Set(validModuleIds.filter((id) => typeof id === 'string'));
  const seen = new Set();
  const result = [];

  for (const item of parsed) {
    if (typeof item === 'string' && allowedSet.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }

  return result;
}

export function parseSafePriceAlerts(rawJson) {
  const parsed = safeJsonParse(rawJson);
  if (!Array.isArray(parsed)) return [];

  const valid = [];
  for (const item of parsed) {
    if (valid.length >= MAX_PRICE_ALERTS) break;
    if (!isPlainObject(item)) continue;

    const coinId = typeof item.coinId === 'string' ? item.coinId.trim().toLowerCase() : '';
    if (!isAllowedCoinId(coinId)) continue;

    const currency = item.currency === 'USD' ? 'USD' : item.currency === 'MYR' ? 'MYR' : null;
    const direction =
      item.direction === 'above' || item.direction === 'below' ? item.direction : null;
    if (!currency || !direction) continue;

    const targetPrice = sanitizeFiniteNumber(item.targetPrice, {
      min: 1e-12,
      max: MAX_FINITE_AMOUNT,
      fallback: 0,
    });
    if (targetPrice <= 0) continue;

    valid.push({
      id: sanitizePlainText(String(item.id ?? ''), 64) || createSafeId('alert'),
      coinId,
      currency,
      direction,
      targetPrice,
      enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
      createdAt: normalizeIsoTimestamp(item.createdAt),
    });
  }

  return valid;
}

export function validateSnapshotPayload(raw) {
  if (!isPlainObject(raw) || !Array.isArray(raw.coins)) {
    return null;
  }

  const usdToMyr = sanitizeFiniteNumber(raw.usdToMyr, {
    min: 1,
    max: 20,
    fallback: 4.35,
  });

  const filteredCoins = [];
  for (const coin of raw.coins) {
    if (!isPlainObject(coin)) continue;
    const coinId = typeof coin.id === 'string' ? coin.id.trim().toLowerCase() : '';
    if (!isAllowedCoinId(coinId)) continue;

    const priceUsd = sanitizeFiniteNumber(coin.priceUsd, {
      min: 1e-12,
      max: MAX_FINITE_AMOUNT,
      fallback: 0,
    });
    const priceMyr = sanitizeFiniteNumber(coin.priceMyr, {
      min: 1e-12,
      max: MAX_FINITE_AMOUNT,
      fallback: 0,
    });
    if (priceUsd <= 0 || priceMyr <= 0) continue;
    if (!isPlainObject(coin.indicators) || !isPlainObject(coin.dcaScore)) continue;

    filteredCoins.push({
      ...coin,
      id: coinId,
      priceUsd,
      priceMyr,
      plainEnglishSummary: sanitizePlainText(coin.plainEnglishSummary ?? '', 600),
    });
  }

  if (filteredCoins.length === 0) return null;

  const rawSent = isPlainObject(raw.marketSentiment) ? raw.marketSentiment : {};
  const fearGreedValue = Math.round(
    clampFiniteNumber(rawSent.fearGreedValue, { min: 0, max: 100, fallback: 50 })
  );
  const fearGreedLabel = sanitizePlainText(rawSent.fearGreedLabel ?? 'Neutral', 32) || 'Neutral';
  const sevenDayTrend = Array.isArray(rawSent.sevenDayTrend)
    ? rawSent.sevenDayTrend
        .slice(0, 7)
        .map((v) => Math.round(clampFiniteNumber(v, { min: 0, max: 100, fallback: 50 })))
    : [50, 50, 50, 50, 50, 50, 50];

  const rawExec = isPlainObject(raw.executiveSummary) ? raw.executiveSummary : {};

  return {
    ...raw,
    usdToMyr,
    dataStatus: raw.dataStatus === 'live' ? 'live' : 'cached_fallback',
    reportFilename: sanitizeReportFilename(
      raw.reportFilename,
      typeof raw.generatedAt === 'string' ? raw.generatedAt.slice(0, 10) : 'daily-report'
    ),
    marketSentiment: {
      fearGreedValue,
      fearGreedLabel,
      sevenDayTrend: sevenDayTrend.length > 0 ? sevenDayTrend : [50],
      buffettLens: sanitizePlainText(rawSent.buffettLens ?? '', 400),
    },
    executiveSummary: {
      headline: sanitizePlainText(rawExec.headline ?? 'Daily Shariah Market Brief', 200),
      bulletInsights: Array.isArray(rawExec.bulletInsights)
        ? rawExec.bulletInsights
            .slice(0, 8)
            .map((b) => sanitizePlainText(b, 400))
            .filter(Boolean)
        : [],
    },
    coins: filteredCoins,
  };
}

export function validateHistoryLogPayload(raw) {
  if (!Array.isArray(raw)) return [];
  const valid = [];

  for (const entry of raw) {
    if (valid.length >= MAX_HISTORY_ENTRIES) break;
    if (!isPlainObject(entry)) continue;
    if (typeof entry.date !== 'string' || !ISO_DATE_RE.test(entry.date.trim())) continue;

    valid.push({
      ...entry,
      date: entry.date.trim(),
      dataStatus: entry.dataStatus === 'live' ? 'live' : 'cached_fallback',
      usdToMyr: sanitizeFiniteNumber(entry.usdToMyr, { min: 1, max: 20, fallback: 4.35 }),
      fearGreedValue: Math.round(
        clampFiniteNumber(entry.fearGreedValue, { min: 0, max: 100, fallback: 50 })
      ),
      fearGreedLabel: sanitizePlainText(entry.fearGreedLabel ?? 'Neutral', 32) || 'Neutral',
      btcPriceUsd: sanitizeFiniteNumber(entry.btcPriceUsd, { fallback: 0 }),
      btcPriceMyr: sanitizeFiniteNumber(entry.btcPriceMyr, { fallback: 0 }),
      ethPriceUsd: sanitizeFiniteNumber(entry.ethPriceUsd, { fallback: 0 }),
      ethPriceMyr: sanitizeFiniteNumber(entry.ethPriceMyr, { fallback: 0 }),
      topDcaScore: Math.round(
        clampFiniteNumber(entry.topDcaScore, { min: 0, max: 100, fallback: 0 })
      ),
      reportFilename: sanitizeReportFilename(entry.reportFilename, entry.date.trim()),
    });
  }

  return valid;
}

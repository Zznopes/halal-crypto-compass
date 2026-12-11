import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SHARIAH_ALLOWLIST,
  ALLOWED_COIN_IDS,
  ALLOWED_SYMBOLS,
  isAllowedCoinId,
  isAllowedSymbol,
  assertAllowedCoinId,
  assertAllowedSymbol,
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
  classifyDcaZone,
} from '../src/utils/indicatorsCore.mjs';

import {
  resolvePurchaseTriplet,
  convertCurrencyAmount,
  calculatePurchaseSummary,
  calculateTargetProfitRate,
  calculateUnifiedPortfolioSummary,
  simulateNextBuy,
} from '../src/utils/purchaseCalcCore.mjs';

test('Shariah Allowlist strictly permits ONLY the 7 SAC-verified coins', () => {
  assert.equal(SHARIAH_ALLOWLIST.length, 7);
  assert.deepEqual(ALLOWED_COIN_IDS, [
    'bitcoin',
    'ethereum',
    'solana',
    'ripple',
    'cardano',
    'chainlink',
    'litecoin',
  ]);
  assert.deepEqual(ALLOWED_SYMBOLS, [
    'BTC',
    'ETH',
    'SOL',
    'XRP',
    'ADA',
    'LINK',
    'LTC',
  ]);

  for (const id of ALLOWED_COIN_IDS) {
    assert.equal(isAllowedCoinId(id), true);
    assert.equal(assertAllowedCoinId(id), id);
  }
  for (const sym of ALLOWED_SYMBOLS) {
    assert.equal(isAllowedSymbol(sym), true);
    assert.equal(assertAllowedSymbol(sym), sym);
  }
});

test('Shariah Allowlist strictly REJECTS meme, riba/lending, gambling, and privacy coins', () => {
  const disallowedIds = [
    'dogecoin',
    'shiba-inu',
    'pepe',
    'aave',
    'compound-governance-token',
    'maker',
    'monero',
    'rollbit-coin',
    '',
  ];
  const disallowedSymbols = ['DOGE', 'SHIB', 'PEPE', 'AAVE', 'COMP', 'MKR', 'XMR', 'RLB'];

  for (const badId of disallowedIds) {
    assert.equal(isAllowedCoinId(badId), false, `Expected ID "${badId}" to be rejected`);
    assert.throws(() => assertAllowedCoinId(badId), /Shariah compliance violation/);
  }

  for (const badSym of disallowedSymbols) {
    assert.equal(isAllowedSymbol(badSym), false, `Expected ticker "${badSym}" to be rejected`);
    assert.throws(() => assertAllowedSymbol(badSym), /Shariah compliance violation/);
  }

  const mixedFeed = [
    { id: 'bitcoin' },
    { id: 'dogecoin' },
    { id: 'aave' },
    { id: 'ethereum' },
    { id: 'pepe' },
  ];
  const filtered = filterStrictlyAllowedCoins(mixedFeed);
  assert.deepEqual(
    filtered.map((c) => c.id),
    ['bitcoin', 'ethereum']
  );
});

test('calculateSMA computes exact SMA 20, SMA 50, and SMA 200 values', () => {
  // 1..200 sequence: mean of a..b is (a + b) / 2
  const prices = Array.from({ length: 200 }, (_, idx) => idx + 1);

  const sma20 = calculateSMA(prices, 20); // 181..200 => (181 + 200) / 2 = 190.5
  const sma50 = calculateSMA(prices, 50); // 151..200 => (151 + 200) / 2 = 175.5
  const sma200 = calculateSMA(prices, 200); // 1..200 => (1 + 200) / 2 = 100.5

  assert.equal(sma20, 190.5);
  assert.equal(sma50, 175.5);
  assert.equal(sma200, 100.5);
  assert.equal(calculateSMA([10, 20, 30], 20), null);
});

test('classifyTrendRegime maps all 4 structural market regimes accurately', () => {
  assert.equal(
    classifyTrendRegime(110, 100, 90),
    'Uptrend (Bullish Structure)'
  );
  assert.equal(
    classifyTrendRegime(75, 85, 95),
    'Downtrend (Bearish Structure)'
  );
  assert.equal(
    classifyTrendRegime(95, 102, 90),
    'Pullback in Long-Term Uptrend'
  );
  assert.equal(
    classifyTrendRegime(92, 88, 100),
    'Recovery Attempt Below Long-Term Trend'
  );
});

test('calculateRSI14 respects 0–100 bounds and Wilder smoothing behavior', () => {
  // Monotonically increasing => RSI 100
  const rising = Array.from({ length: 30 }, (_, i) => 100 + i * 5);
  assert.equal(calculateRSI14(rising), 100);

  // Monotonically decreasing => RSI 0
  const falling = Array.from({ length: 30 }, (_, i) => 500 - i * 5);
  assert.equal(calculateRSI14(falling), 0);

  // Flat prices => RSI 50
  const flat = Array.from({ length: 30 }, () => 250);
  assert.equal(calculateRSI14(flat), 50);

  // Alternating mild gains and losses stays bounded between 0 and 100
  const oscillating = Array.from({ length: 40 }, (_, i) =>
    i % 2 === 0 ? 100 : 103
  );
  const rsiOsc = calculateRSI14(oscillating);
  assert.ok(rsiOsc >= 0 && rsiOsc <= 100);

  assert.equal(classifyRsiZone(24), 'Oversold — Historically Strong Value Zone');
  assert.equal(classifyRsiZone(38), 'Cooling / Accumulation Friendly');
  assert.equal(classifyRsiZone(52), 'Neutral / Balanced');
  assert.equal(classifyRsiZone(65), 'Warming Up — Avoid Chasing Green Candles');
  assert.equal(classifyRsiZone(78), 'Overbought — High Short-Term Pullback Risk');
});

test('Support/Resistance, Volatility, and ATH Drawdown calculations are accurate', () => {
  const prices = Array.from({ length: 100 }, (_, i) => 100 + i); // 100..199
  const sr = calculateSupportResistance(prices);
  assert.equal(sr.support1Usd, 170); // min of last 30 (170..199)
  assert.equal(sr.resistance1Usd, 199);
  assert.equal(sr.support2Usd, 110); // min of last 90 (110..199)
  assert.equal(sr.resistance2Usd, 199);

  const vol = calculateVolatility30d(prices);
  assert.ok(vol > 0 && vol < 50);
  assert.equal(classifyVolatility(vol), 'Moderate (<50%)');
  assert.equal(classifyVolatility(65), 'Elevated (50%–80%)');
  assert.equal(classifyVolatility(95), 'High (>80%)');

  assert.equal(calculateAthDrawdown(75000, 100000), -25);
  assert.equal(calculateAthDrawdown(100000, 100000), 0);
});

test('calculateDcaScore enforces 0–100 bounds and 4-component breakdown rules', () => {
  // Maximum value / deep fear scenario -> 100/100
  const maxScore = calculateDcaScore({
    rsi14: 20, // <= 25 => 30 pts
    price: 80, // -20% below SMA200 (100) => 25 pts
    sma200: 100,
    fearGreedValue: 0, // (100 - 0)*0.25 => 25 pts
    athDrawdownPct: -60, // < -50% => 20 pts
  });
  assert.equal(maxScore.total, 100);
  assert.equal(maxScore.zone, 'Strong Accumulation Zone');
  assert.deepEqual(maxScore.breakdown, {
    rsiPts: 30,
    sma200Pts: 25,
    sentimentPts: 25,
    drawdownPts: 20,
  });

  // Extreme euphoria scenario -> minimum score (2/100)
  const minScore = calculateDcaScore({
    rsi14: 82, // >= 75 => 0 pts
    price: 170, // +70% above SMA200 => 0 pts
    sma200: 100,
    fearGreedValue: 100, // 0 pts
    athDrawdownPct: -3, // within 15% of ATH => 2 pts
  });
  assert.equal(minScore.total, 2);
  assert.equal(minScore.zone, 'Overheated / Caution Zone');

  // Steady mid-range DCA scenario
  const midScore = calculateDcaScore({
    rsi14: 45, // ((75-45)/50)*30 = 18 pts
    price: 100, // near SMA200 (±5%) => 15 pts
    sma200: 100,
    fearGreedValue: 40, // (100-40)*0.25 = 15 pts
    athDrawdownPct: -35, // -30% to -50% => 14 pts
  });
  assert.equal(midScore.total, 62);
  assert.equal(midScore.zone, 'Steady DCA Zone');
  assert.equal(classifyDcaZone(45), 'Neutral / Hold Zone');
});

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('Generated latest_analysis.json contains live data for all 7 allowed coins and zero forbidden coins', async () => {
  const raw = await fs.readFile(
    path.join(ROOT, 'public', 'data', 'latest_analysis.json'),
    'utf8'
  );
  const snapshot = JSON.parse(raw);

  assert.equal(snapshot.timezone, 'Asia/Kuala_Lumpur');
  assert.ok(snapshot.usdToMyr > 2 && snapshot.usdToMyr < 10);
  assert.equal(snapshot.coins.length, 7);

  for (const coin of snapshot.coins) {
    assert.equal(isAllowedCoinId(coin.id), true);
    assert.equal(isAllowedSymbol(coin.symbol), true);
    assert.ok(coin.priceUsd > 0, `Expected ${coin.symbol} priceUsd > 0`);
    assert.ok(coin.priceMyr > 0, `Expected ${coin.symbol} priceMyr > 0`);
    assert.ok(
      coin.indicators.rsi14 >= 0 && coin.indicators.rsi14 <= 100,
      `Expected ${coin.symbol} RSI within 0..100`
    );
    assert.ok(
      coin.dcaScore.total >= 0 && coin.dcaScore.total <= 100,
      `Expected ${coin.symbol} DCA score within 0..100`
    );
    assert.ok(
      coin.history90d.length >= 80,
      `Expected ${coin.symbol} to have >= 80 daily history points, got ${coin.history90d.length}`
    );
  }
});

test('Investment Academy curriculum has all 6 complete modules and zero placeholders', async () => {
  const academySrc = await fs.readFile(
    path.join(ROOT, 'src', 'data', 'academyContent.ts'),
    'utf8'
  );
  for (let m = 1; m <= 6; m += 1) {
    assert.ok(
      academySrc.includes(`id: 'module-${m}'`),
      `Missing module-${m} in academyContent.ts`
    );
  }
  for (let p = 1; p <= 10; p += 1) {
    assert.ok(
      academySrc.includes(`number: ${p},`),
      `Missing Principle ${p} in academyContent.ts`
    );
  }
  assert.equal(/coming soon/i.test(academySrc), false);
  assert.equal(/add more details here/i.test(academySrc), false);
});

test('Purchase Calculator resolves any 2-of-3 fields accurately', () => {
  // User example: 0.001 BTC bought for 250 MYR => rate 250,000 MYR/BTC
  const r1 = resolvePurchaseTriplet({ amount: 0.001, totalSpent: 250, solveFor: 'unitRate' });
  assert.equal(r1.unitRate, 250000);

  const r2 = resolvePurchaseTriplet({ totalSpent: 250, unitRate: 250000, solveFor: 'amount' });
  assert.equal(r2.amount, 0.001);

  const r3 = resolvePurchaseTriplet({ amount: 0.002, unitRate: 300000, solveFor: 'totalSpent' });
  assert.equal(r3.totalSpent, 600);
});

test('Purchase Calculator aggregates multi-lot MYR/USD buys, break-even price, fees, and profit targets', () => {
  // Lot 1: 0.001 BTC for 250 MYR (@ 250,000 MYR/BTC)
  // Lot 2: 0.002 BTC for 600 MYR (@ 300,000 MYR/BTC)
  // Combined: 0.003 BTC, 850 MYR total => break-even = 283,333.3333... MYR/BTC
  const summary = calculatePurchaseSummary({
    purchases: [
      { id: '1', coinId: 'bitcoin', currency: 'MYR', amount: 0.001, unitRate: 250000, totalSpent: 250, buyFeePct: 0 },
      { id: '2', coinId: 'bitcoin', currency: 'MYR', amount: 0.002, unitRate: 300000, totalSpent: 600, buyFeePct: 0 },
    ],
    currentPriceInCurrency: 270000,
    targetCurrency: 'MYR',
    usdToMyr: 4.35,
    sellFeePct: 0,
  });

  assert.equal(summary.purchaseCount, 2);
  assert.ok(Math.abs(summary.totalCoins - 0.003) < 1e-12);
  assert.equal(summary.totalCost, 850);
  assert.ok(Math.abs(summary.breakEvenPrice - 850 / 0.003) < 1e-6);
  assert.equal(summary.isInProfit, false);
  assert.ok(summary.priceDeltaToBreakEven > 0);

  // Mixed MYR + USD conversion check (1 USD = 4.0 MYR)
  const mixed = calculatePurchaseSummary({
    purchases: [
      { id: 'a', coinId: 'bitcoin', currency: 'MYR', amount: 0.001, unitRate: 200000, totalSpent: 200, buyFeePct: 0 },
      { id: 'b', coinId: 'bitcoin', currency: 'USD', amount: 0.001, unitRate: 75000, totalSpent: 75, buyFeePct: 0 },
    ],
    currentPriceInCurrency: 300000,
    targetCurrency: 'MYR',
    usdToMyr: 4.0,
    sellFeePct: 0,
  });
  // 200 MYR + (75 * 4 = 300 MYR) = 500 MYR for 0.002 BTC => 250,000 MYR/BTC
  assert.equal(mixed.totalCost, 500);
  assert.equal(mixed.breakEvenPrice, 250000);
  assert.equal(mixed.isInProfit, true);
  assert.equal(mixed.unrealizedPnl, 100);
  assert.equal(convertCurrencyAmount(100, 'USD', 'MYR', 4.0), 400);
  assert.equal(convertCurrencyAmount(400, 'MYR', 'USD', 4.0), 100);

  // Target profit projection with 1% sell fee
  const target10 = calculateTargetProfitRate({
    totalCost: 1000,
    totalCoins: 0.01,
    currentPriceInCurrency: 100000,
    targetProfitPct: 10,
    sellFeePct: 1,
  });
  // Net value needed = 1100; gross value needed = 1100 / 0.99; price = gross / 0.01
  assert.ok(Math.abs(target10.projectedNetProfit - 100) < 1e-6);
  assert.ok(Math.abs(target10.requiredPrice - 1100 / 0.99 / 0.01) < 1e-6);
});

test('Unified 7-Coin Portfolio Summary aggregates multi-coin holdings, weights, and MYR Zakat value', () => {
  const mockCoins = [
    { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', priceMyr: 200000, priceUsd: 50000 },
    { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', priceMyr: 10000, priceUsd: 2500 },
    { id: 'solana', symbol: 'SOL', name: 'Solana', priceMyr: 500, priceUsd: 125 },
  ];
  const purchasesByCoin = {
    bitcoin: [
      { id: 'b1', coinId: 'bitcoin', currency: 'MYR', amount: 0.01, unitRate: 180000, totalSpent: 1800, buyFeePct: 0 },
    ],
    ethereum: [
      { id: 'e1', coinId: 'ethereum', currency: 'USD', amount: 0.2, unitRate: 2000, totalSpent: 400, buyFeePct: 0 },
    ],
    solana: [],
  };

  // At 1 USD = 4.0 MYR:
  // BTC: live = 0.01 * 200,000 = 2,000 MYR, cost = 1,800 MYR (+200 MYR)
  // ETH: live = 0.2 * 10,000 = 2,000 MYR, cost = 400 * 4 = 1,600 MYR (+400 MYR)
  // Combined: live = 4,000 MYR, cost = 3,400 MYR, P&L = +600 MYR, weights = 50% / 50%
  const portfolio = calculateUnifiedPortfolioSummary({
    purchasesByCoin,
    coins: mockCoins,
    targetCurrency: 'MYR',
    usdToMyr: 4.0,
    sellFeePct: 0,
  });

  assert.equal(portfolio.activeCoinCount, 2);
  assert.equal(portfolio.totalPurchases, 2);
  assert.equal(portfolio.totalCost, 3400);
  assert.equal(portfolio.totalLiveValue, 4000);
  assert.equal(portfolio.totalLiveValueMyr, 4000);
  assert.equal(portfolio.totalUnrealizedPnl, 600);
  assert.ok(Math.abs(portfolio.breakdown[0].allocationPct - 50) < 1e-6);
  assert.ok(Math.abs(portfolio.breakdown[1].allocationPct - 50) < 1e-6);
});

test('What-If Next Buy Simulator calculates average-down break-even improvement accurately', () => {
  const existing = [
    { id: '1', coinId: 'bitcoin', currency: 'MYR', amount: 0.001, unitRate: 300000, totalSpent: 300, buyFeePct: 0 },
  ];

  // Buying RM 300 more at RM 200,000/BTC adds 0.0015 BTC -> 0.0025 BTC total for RM 600 => break-even RM 240,000
  const sim = simulateNextBuy({
    purchases: existing,
    currentPriceInCurrency: 200000,
    targetCurrency: 'MYR',
    usdToMyr: 4.35,
    sellFeePct: 0,
    nextSpend: 300,
    nextBuyPrice: 200000,
  });

  assert.ok(Math.abs(sim.addedCoins - 0.0015) < 1e-12);
  assert.equal(sim.oldBreakEvenPrice, 300000);
  assert.equal(sim.newBreakEvenPrice, 240000);
  assert.equal(sim.breakEvenDelta, -60000);
  assert.ok(Math.abs(sim.breakEvenDeltaPct - -20) < 1e-6);
  assert.equal(sim.improvesBreakEven, true);
  assert.equal(sim.newTotalCost, 600);
});

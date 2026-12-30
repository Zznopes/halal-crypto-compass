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
  calculateSwingStressTest,
  executePaperSwingTrade,
  calculateSwingSimBenchmark,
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

test('Swing Stress-Test Calculator computes cycle coin gain, recovery swings, and missed breakout loss accurately', () => {
  // Blueprint example: 0.001721 BTC, $95.85 capital, Sell $48,000, Rebuy $43,500, 50% portion, +3% scalp, 0% fee, $41,000 ref
  const res = calculateSwingStressTest({
    currentCoins: 0.001721,
    investedCapital: 95.85,
    sellPrice: 48000,
    rebuyPrice: 43500,
    portionPct: 50,
    targetScalpPct: 3,
    feePct: 0,
    referencePrice: 41000,
  });

  assert.ok(Math.abs(res.soldCoins - 0.0008605) < 1e-12);
  assert.ok(Math.abs(res.cashFromSell - 41.304) < 1e-6);
  // Rebought = 41.304 / 43500 = 0.00094951724...; total = 0.0008605 + 0.00094951724 = 0.00181001724
  assert.ok(Math.abs(res.newTotalCoins - (0.0008605 + 41.304 / 43500)) < 1e-12);
  assert.ok(res.effectiveGainPct > 5.1 && res.effectiveGainPct < 5.3);
  // At 50% portion and +3% scalp (0% fee), multiplier = 1.015; ln(95.85 / 70.561) / ln(1.015) = 20.57 => 21 swings
  assert.equal(res.consecutiveSwingsNeeded, 21);
  assert.equal(res.feeExceedsScalp, false);
  // +10% breakout above $48,000 ($52,800) loses 10% on the $41.304 cash side = $4.1304
  assert.ok(Math.abs(res.missedBreakoutLoss - 4.1304) < 1e-6);

  // If round-trip fees exceed scalp %, feeExceedsScalp triggers cleanly
  const feeEaten = calculateSwingStressTest({
    currentCoins: 0.001721,
    investedCapital: 95.85,
    sellPrice: 48000,
    rebuyPrice: 43500,
    portionPct: 100,
    targetScalpPct: 0.3,
    feePct: 0.25,
    referencePrice: 41000,
  });
  assert.equal(feeEaten.feeExceedsScalp, true);
  assert.equal(feeEaten.consecutiveSwingsNeeded, null);
});

test('Paper-Trade Swing Simulator executes spot-only buys/sells, tracks win rate, and benchmarks vs HODL', () => {
  const initial = {
    startingCoins: 0.001721,
    currentCoins: 0.001721,
    virtualCashUsd: 0,
    feePercent: 0,
    cashPoolAvgNetSellPriceUsd: 0,
    wins: 0,
    completedCycles: 0,
  };

  // Cannot BUY when virtualCashUsd is 0 (zero margin / zero borrowing)
  assert.equal(
    executePaperSwingTrade({ portfolio: initial, type: 'BUY', portionPct: 50, priceUsd: 48000 }),
    null
  );

  // 1) Sell 50% at $48,000
  const afterSell = executePaperSwingTrade({
    portfolio: initial,
    type: 'SELL',
    portionPct: 50,
    priceUsd: 48000,
    id: 'sim_001',
  });
  assert.ok(afterSell);
  assert.ok(Math.abs(afterSell.portfolio.currentCoins - 0.0008605) < 1e-12);
  assert.ok(Math.abs(afterSell.portfolio.virtualCashUsd - 41.304) < 1e-6);
  assert.equal(afterSell.trade.portion, '50%');

  // 2) Rebuy 100% of cash at $43,500 => winning cycle!
  const afterRebuy = executePaperSwingTrade({
    portfolio: afterSell.portfolio,
    type: 'BUY',
    portionPct: 100,
    priceUsd: 43500,
    id: 'sim_002',
  });
  assert.ok(afterRebuy);
  assert.equal(afterRebuy.portfolio.virtualCashUsd, 0);
  assert.equal(afterRebuy.portfolio.completedCycles, 1);
  assert.equal(afterRebuy.portfolio.wins, 1);
  assert.equal(afterRebuy.trade.cycleOutcome, 'WIN');
  assert.ok(afterRebuy.portfolio.currentCoins > initial.startingCoins);

  // 3) Benchmark at live price $45,000 in MYR (FX 4.0)
  const bench = calculateSwingSimBenchmark({
    portfolio: afterRebuy.portfolio,
    livePriceUsd: 45000,
    targetCurrency: 'MYR',
    usdToMyr: 4.0,
  });
  assert.ok(bench.simTotalValue > bench.hodlTotalValue);
  assert.ok(bench.edgeVsHodl > 0);
  assert.equal(bench.winRatePct, 100);
});

import {
  sanitizeFiniteNumber,
  clampFiniteNumber,
  sanitizePlainText,
  sanitizeReportFilename,
  parseSafePurchasesMap,
  parseSafeSwingState,
  parseSafeAcademyProgress,
  parseSafePriceAlerts,
  validateSnapshotPayload,
} from '../src/utils/securityCore.mjs';

test('Security validators reject Infinity, NaN, out-of-range numbers, and control chars', () => {
  assert.equal(sanitizeFiniteNumber(NaN, { fallback: 5 }), 5);
  assert.equal(sanitizeFiniteNumber(Infinity, { fallback: 5 }), 5);
  assert.equal(sanitizeFiniteNumber(-Infinity, { fallback: 5 }), 5);
  assert.equal(sanitizeFiniteNumber(-10, { min: 0, fallback: 0 }), 0);
  assert.equal(sanitizeFiniteNumber(1e15, { max: 1e12, fallback: 0 }), 0);
  assert.equal(sanitizeFiniteNumber(250.5, { min: 0, max: 1e12 }), 250.5);

  assert.equal(clampFiniteNumber(150, { min: 0, max: 100 }), 100);
  assert.equal(clampFiniteNumber(-20, { min: 0, max: 100 }), 0);
  assert.equal(clampFiniteNumber('not-a-num', { min: 0, max: 100, fallback: 50 }), 50);

  assert.equal(sanitizePlainText('Hello\n<script>alert(1)</script>`test`', 80), 'Hello scriptalert(1)/scripttest');
  assert.equal(sanitizePlainText('A'.repeat(100), 40).length, 40);

  assert.equal(sanitizeReportFilename('2026-12-25.md'), '2026-12-25.md');
  assert.equal(sanitizeReportFilename('../../etc/passwd', '2026-12-25'), '2026-12-25.md');
  assert.equal(sanitizeReportFilename('evil.html', 'bad-date'), 'daily-report.md');
});

test('parseSafePurchasesMap blocks non-allowlisted coins, __proto__, and invalid entries', () => {
  const maliciousPayload = JSON.stringify({
    bitcoin: [
      { id: 'ok1', coinId: 'bitcoin', currency: 'MYR', amount: 0.01, unitRate: 250000, totalSpent: 2500, buyFeePct: 99, note: 'Good\n<note>' },
      { id: 'bad_inf', coinId: 'bitcoin', currency: 'MYR', amount: null, unitRate: 100, totalSpent: 100 },
      { id: 'bad_neg', coinId: 'bitcoin', currency: 'USD', amount: -5, unitRate: 100, totalSpent: -500 },
      { id: 'bad_huge', coinId: 'bitcoin', currency: 'USD', amount: 1e15, unitRate: 1, totalSpent: 1e15 },
    ],
    dogecoin: [{ id: 'nope', coinId: 'dogecoin', currency: 'MYR', amount: 100, unitRate: 1, totalSpent: 100 }],
    aave: [{ id: 'nope2', coinId: 'aave', currency: 'USD', amount: 10, unitRate: 100, totalSpent: 1000 }],
    __proto__: { polluted: true },
  });

  const clean = parseSafePurchasesMap(maliciousPayload);
  assert.equal(clean.bitcoin.length, 1);
  assert.equal(clean.bitcoin[0].buyFeePct, 20); // clamped to safe max
  assert.equal(clean.bitcoin[0].note, 'Good note');
  assert.equal('dogecoin' in clean, false);
  assert.equal('aave' in clean, false);
  assert.equal(({}).polluted, undefined);
});

test('parseSafeSwingState drops malformed trades and non-allowlisted coins', () => {
  const raw = JSON.stringify({
    bitcoin: {
      simPortfolio: { startingCoins: 0.01, currentCoins: 0.01, virtualCashUsd: 10, feePercent: 50, wins: 5, completedCycles: 2 },
      simTrades: [
        { id: 't1', type: 'SELL', portion: '50%', priceUsd: 50000, coinAmount: 0.005, usdValue: 250, feePercent: 0.4 },
        { id: 't_bad_type', type: 'SHORT', portion: '50%', priceUsd: 50000, coinAmount: 0.005, usdValue: 250 },
        { id: 't_bad_port', type: 'BUY', portion: '99%', priceUsd: 50000, coinAmount: 0.005, usdValue: 250 },
        { id: 't_bad_val', type: 'BUY', portion: '25%', priceUsd: 0, coinAmount: 0.005, usdValue: 250 },
      ],
    },
    pepe: {
      simPortfolio: { startingCoins: 100, currentCoins: 100 },
      simTrades: [],
    },
  });

  const clean = parseSafeSwingState(raw);
  assert.ok(clean.bitcoin);
  assert.equal(clean.bitcoin.simPortfolio.feePercent, 20);
  assert.equal(clean.bitcoin.simPortfolio.wins, 2); // capped at completedCycles
  assert.equal(clean.bitcoin.simTrades.length, 1);
  assert.equal(clean.pepe, undefined);
});

test('parseSafeAcademyProgress and parseSafePriceAlerts enforce strict allowlists', () => {
  const progress = parseSafeAcademyProgress(
    JSON.stringify(['module-1', 'module-1', 'module-99', '<xss>', 123, 'module-6']),
    ['module-1', 'module-2', 'module-3', 'module-4', 'module-5', 'module-6']
  );
  assert.deepEqual(progress, ['module-1', 'module-6']);

  const alerts = parseSafePriceAlerts(
    JSON.stringify([
      { id: 'a1', coinId: 'bitcoin', currency: 'MYR', direction: 'below', targetPrice: 300000, enabled: true },
      { id: 'a2', coinId: 'dogecoin', currency: 'MYR', direction: 'above', targetPrice: 2, enabled: true },
      { id: 'a3', coinId: 'ethereum', currency: 'USD', direction: 'sideways', targetPrice: 2000, enabled: true },
      { id: 'a4', coinId: 'solana', currency: 'USD', direction: 'above', targetPrice: -10, enabled: true },
    ])
  );
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].coinId, 'bitcoin');
});

test('validateSnapshotPayload strips disallowed coins and clamps Fear & Greed', () => {
  const validated = validateSnapshotPayload({
    usdToMyr: 999,
    dataStatus: 'hacked',
    reportFilename: '../../evil.md',
    marketSentiment: { fearGreedValue: 180, fearGreedLabel: 'Greed\n<script>' },
    executiveSummary: { headline: 'Test', bulletInsights: ['Line 1'] },
    coins: [
      { id: 'bitcoin', priceUsd: 90000, priceMyr: 390000, indicators: {}, dcaScore: {} },
      { id: 'dogecoin', priceUsd: 0.2, priceMyr: 0.8, indicators: {}, dcaScore: {} },
      { id: 'ethereum', priceUsd: -1, priceMyr: 100, indicators: {}, dcaScore: {} },
    ],
  });
  assert.ok(validated);
  assert.equal(validated.usdToMyr, 4.35);
  assert.equal(validated.dataStatus, 'cached_fallback');
  assert.equal(validated.reportFilename, 'daily-report.md');
  assert.equal(validated.marketSentiment.fearGreedValue, 100);
  assert.equal(validated.coins.length, 1);
  assert.equal(validated.coins[0].id, 'bitcoin');
});

import {
  LUNO_HATA_RESEARCH_META,
  COIN_GUIDE_CATEGORIES,
  LUNO_HATA_SHARIAH_COINS,
  filterCoinGuideProfiles,
  groupCoinsByCategory,
} from '../src/data/lunoHataCoinGuideCore.mjs';

test('Luno & Hata Coin Guide contains strictly the 15 SAC-certified coins across 5 functional categories', () => {
  assert.equal(SHARIAH_ALLOWLIST.length, 7);
  assert.equal(LUNO_HATA_SHARIAH_COINS.length, 15);
  assert.equal(COIN_GUIDE_CATEGORIES.length, 5);
  assert.equal(LUNO_HATA_RESEARCH_META.combinedShariahCoins, 15);
  assert.equal(LUNO_HATA_RESEARCH_META.lunoShariahCoins, 14);
  assert.equal(LUNO_HATA_RESEARCH_META.hataShariahCoins, 15);
  assert.equal(LUNO_HATA_RESEARCH_META.sharedOnBothApps, 14);
  assert.equal(LUNO_HATA_RESEARCH_META.hataExclusiveCoins, 1);

  const expectedSymbols = [
    'BTC',
    'LTC',
    'BCH',
    'XRP',
    'XLM',
    'ETH',
    'SOL',
    'ADA',
    'AVAX',
    'POL',
    'DOT',
    'ATOM',
    'LINK',
    'UNI',
    'WLD',
  ];
  assert.deepEqual(
    LUNO_HATA_SHARIAH_COINS.map((c) => c.symbol),
    expectedSymbols
  );

  // Unique IDs and unique brand glyphs
  assert.equal(new Set(LUNO_HATA_SHARIAH_COINS.map((c) => c.id)).size, 15);
  assert.equal(new Set(LUNO_HATA_SHARIAH_COINS.map((c) => c.glyph)).size, 15);

  // Strictly zero meme, riba/lending, gambling, or privacy coins
  const forbiddenSymbols = new Set([
    'DOGE',
    'SHIB',
    'PEPE',
    'WIF',
    'FLOKI',
    'TRUMP',
    'AAVE',
    'COMP',
    'MKR',
    'SKY',
    'PENDLE',
    'XMR',
    'ZEC',
    'RLB',
  ]);
  for (const coin of LUNO_HATA_SHARIAH_COINS) {
    assert.equal(forbiddenSymbols.has(coin.symbol), false, `Forbidden coin ${coin.symbol}`);
    assert.ok(coin.whatItActuallyIs.trim().length > 40);
    assert.ok(coin.tokenUtility.trim().length > 30);
    assert.ok(coin.howItComparesToPeers.trim().length > 30);
    assert.ok(coin.shariahRationale.trim().length > 30);
    assert.ok(coin.investorRisks.trim().length > 30);
    assert.match(coin.sacMeeting, /SAC Meeting/);
  }

  // Core 7 watchlist links match SHARIAH_ALLOWLIST 1-for-1
  const linkedCoreIds = LUNO_HATA_SHARIAH_COINS.map((c) => c.coreWatchlistCoinId)
    .filter(Boolean)
    .sort();
  assert.deepEqual(linkedCoreIds, [...ALLOWED_COIN_IDS].sort());
});

test('Luno & Hata Coin Guide filters by exchange, category, and search query accurately', () => {
  const lunoOnly = filterCoinGuideProfiles({ exchangeFilter: 'LUNO' });
  assert.equal(lunoOnly.length, 14);
  assert.equal(lunoOnly.some((c) => c.symbol === 'WLD'), false);

  const hataAll = filterCoinGuideProfiles({ exchangeFilter: 'HATA' });
  assert.equal(hataAll.length, 15);

  const bothApps = filterCoinGuideProfiles({ exchangeFilter: 'BOTH' });
  assert.equal(bothApps.length, 14);
  assert.equal(bothApps.some((c) => c.symbol === 'WLD'), false);

  const hataExclusive = filterCoinGuideProfiles({ exchangeFilter: 'HATA_ONLY' });
  assert.deepEqual(
    hataExclusive.map((c) => c.symbol),
    ['WLD']
  );

  const grouped = groupCoinsByCategory();
  assert.equal(grouped.length, 5);
  assert.deepEqual(
    grouped.map((g) => g.coins.length),
    [3, 2, 4, 3, 3]
  );

  const remittanceHits = filterCoinGuideProfiles({ query: 'remittance' });
  assert.ok(remittanceHits.some((c) => c.symbol === 'XRP'));
  assert.ok(remittanceHits.some((c) => c.symbol === 'XLM'));

  const oracleHits = filterCoinGuideProfiles({ query: 'oracle' });
  assert.deepEqual(
    oracleHits.map((c) => c.symbol),
    ['LINK']
  );

  const smartCat = filterCoinGuideProfiles({ categoryFilter: 'smart-contract-l1' });
  assert.deepEqual(
    smartCat.map((c) => c.symbol),
    ['ETH', 'SOL', 'ADA', 'AVAX']
  );

  // Overlong query is safely bounded and returns no crashes
  const overlongHits = filterCoinGuideProfiles({ query: 'x'.repeat(200) });
  assert.equal(overlongHits.length, 0);
});

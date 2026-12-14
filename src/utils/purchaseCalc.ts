import type {
  AllowedCoinId,
  CoinAnalysis,
  CurrencyCode,
  NextBuySimulationResult,
  ProfitTargetProjection,
  PurchaseEntry,
  PurchasePortfolioSummary,
  SwingPortionPct,
  SwingSimBenchmarkResult,
  SwingSimPortfolioState,
  SwingSimTradeEntry,
  SwingStressTestResult,
  UnifiedPortfolioSummary,
} from '../types/market';
import {
  resolvePurchaseTriplet as rawResolvePurchaseTriplet,
  convertCurrencyAmount as rawConvertCurrencyAmount,
  calculatePurchaseSummary as rawCalculatePurchaseSummary,
  calculateTargetProfitRate as rawCalculateTargetProfitRate,
  calculateUnifiedPortfolioSummary as rawCalculateUnifiedPortfolioSummary,
  simulateNextBuy as rawSimulateNextBuy,
  calculateSwingStressTest as rawCalculateSwingStressTest,
  executePaperSwingTrade as rawExecutePaperSwingTrade,
  calculateSwingSimBenchmark as rawCalculateSwingSimBenchmark,
} from './purchaseCalcCore.mjs';

export function resolvePurchaseTriplet(params: {
  amount?: number;
  totalSpent?: number;
  unitRate?: number;
  solveFor?: 'amount' | 'totalSpent' | 'unitRate';
}): { amount: number; totalSpent: number; unitRate: number } {
  return rawResolvePurchaseTriplet({
    amount: params.amount ?? 0,
    totalSpent: params.totalSpent ?? 0,
    unitRate: params.unitRate ?? 0,
    solveFor: params.solveFor,
  });
}

export function convertCurrencyAmount(
  value: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  usdToMyr: number
): number {
  return rawConvertCurrencyAmount(value, fromCurrency, toCurrency, usdToMyr);
}

export function calculatePurchaseSummary(params: {
  purchases: PurchaseEntry[];
  currentPriceInCurrency: number;
  targetCurrency: CurrencyCode;
  usdToMyr: number;
  sellFeePct?: number;
}): PurchasePortfolioSummary {
  return (rawCalculatePurchaseSummary as (p: unknown) => PurchasePortfolioSummary)(params);
}

export function calculateTargetProfitRate(params: {
  totalCost: number;
  totalCoins: number;
  currentPriceInCurrency: number;
  targetProfitPct: number;
  sellFeePct?: number;
}): ProfitTargetProjection {
  return rawCalculateTargetProfitRate({
    totalCost: params.totalCost,
    totalCoins: params.totalCoins,
    currentPriceInCurrency: params.currentPriceInCurrency,
    targetProfitPct: params.targetProfitPct,
    sellFeePct: params.sellFeePct ?? 0,
  }) as ProfitTargetProjection;
}

export function calculateUnifiedPortfolioSummary(params: {
  purchasesByCoin: Record<AllowedCoinId, PurchaseEntry[]>;
  coins: CoinAnalysis[];
  targetCurrency: CurrencyCode;
  usdToMyr: number;
  sellFeePct?: number;
}): UnifiedPortfolioSummary {
  return (
    rawCalculateUnifiedPortfolioSummary as (p: unknown) => UnifiedPortfolioSummary
  )({
    ...params,
    sellFeePct: params.sellFeePct ?? 0,
  });
}

export function simulateNextBuy(params: {
  purchases: PurchaseEntry[];
  currentPriceInCurrency: number;
  targetCurrency: CurrencyCode;
  usdToMyr: number;
  sellFeePct?: number;
  nextSpend: number;
  nextBuyPrice: number;
  nextBuyFeePct?: number;
}): NextBuySimulationResult {
  return (rawSimulateNextBuy as (p: unknown) => NextBuySimulationResult)({
    ...params,
    sellFeePct: params.sellFeePct ?? 0,
    nextBuyFeePct: params.nextBuyFeePct ?? 0,
  });
}

export function calculateSwingStressTest(params: {
  currentCoins: number;
  investedCapital: number;
  sellPrice: number;
  rebuyPrice: number;
  portionPct: SwingPortionPct;
  targetScalpPct: number;
  feePct?: number;
  referencePrice: number;
}): SwingStressTestResult {
  return (rawCalculateSwingStressTest as (p: unknown) => SwingStressTestResult)({
    currentCoins: params.currentCoins,
    investedCapital: params.investedCapital,
    sellPrice: params.sellPrice,
    rebuyPrice: params.rebuyPrice,
    portionPct: params.portionPct,
    targetScalpPct: params.targetScalpPct,
    feePct: params.feePct ?? 0,
    referencePrice: params.referencePrice,
  });
}

export function executePaperSwingTrade(params: {
  portfolio: SwingSimPortfolioState;
  type: 'SELL' | 'BUY';
  portionPct: SwingPortionPct;
  priceUsd: number;
  feePercent?: number;
  id?: string;
  timestamp?: string;
}): { portfolio: SwingSimPortfolioState; trade: SwingSimTradeEntry } | null {
  return (
    rawExecutePaperSwingTrade as (
      p: unknown
    ) => { portfolio: SwingSimPortfolioState; trade: SwingSimTradeEntry } | null
  )({
    portfolio: params.portfolio,
    type: params.type,
    portionPct: params.portionPct,
    priceUsd: params.priceUsd,
    feePercent: params.feePercent ?? params.portfolio.feePercent,
    id: params.id ?? `sim_${Date.now()}`,
    timestamp: params.timestamp ?? new Date().toISOString(),
  });
}

export function calculateSwingSimBenchmark(params: {
  portfolio: SwingSimPortfolioState;
  livePriceUsd: number;
  targetCurrency: CurrencyCode;
  usdToMyr: number;
}): SwingSimBenchmarkResult {
  return (rawCalculateSwingSimBenchmark as (p: unknown) => SwingSimBenchmarkResult)({
    portfolio: params.portfolio,
    livePriceUsd: params.livePriceUsd,
    targetCurrency: params.targetCurrency,
    usdToMyr: params.usdToMyr,
  });
}

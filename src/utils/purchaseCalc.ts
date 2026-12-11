import type {
  AllowedCoinId,
  CoinAnalysis,
  CurrencyCode,
  NextBuySimulationResult,
  ProfitTargetProjection,
  PurchaseEntry,
  PurchasePortfolioSummary,
  UnifiedPortfolioSummary,
} from '../types/market';
import {
  resolvePurchaseTriplet as rawResolvePurchaseTriplet,
  convertCurrencyAmount as rawConvertCurrencyAmount,
  calculatePurchaseSummary as rawCalculatePurchaseSummary,
  calculateTargetProfitRate as rawCalculateTargetProfitRate,
  calculateUnifiedPortfolioSummary as rawCalculateUnifiedPortfolioSummary,
  simulateNextBuy as rawSimulateNextBuy,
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

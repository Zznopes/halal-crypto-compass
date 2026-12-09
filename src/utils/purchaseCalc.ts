import type {
  CurrencyCode,
  ProfitTargetProjection,
  PurchaseEntry,
  PurchasePortfolioSummary,
} from '../types/market';
import {
  resolvePurchaseTriplet as rawResolvePurchaseTriplet,
  convertCurrencyAmount as rawConvertCurrencyAmount,
  calculatePurchaseSummary as rawCalculatePurchaseSummary,
  calculateTargetProfitRate as rawCalculateTargetProfitRate,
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
  return rawCalculateTargetProfitRate(params) as ProfitTargetProjection;
}

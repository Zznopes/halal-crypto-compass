import type {
  DcaScore,
  DcaZoneLabel,
  TrendRegime,
  VolatilityCategory,
} from '../types/market';
import {
  calculateSMA as rawCalculateSMA,
  classifyTrendRegime as rawClassifyTrendRegime,
  calculateRSI14 as rawCalculateRSI14,
  classifyRsiZone as rawClassifyRsiZone,
  calculateSupportResistance as rawCalculateSupportResistance,
  calculateVolatility30d as rawCalculateVolatility30d,
  classifyVolatility as rawClassifyVolatility,
  calculateAthDrawdown as rawCalculateAthDrawdown,
  calculateDcaScore as rawCalculateDcaScore,
  classifyDcaZone as rawClassifyDcaZone,
  getBuffettSentimentLens as rawGetBuffettSentimentLens,
} from './indicatorsCore.mjs';

export function calculateSMA(prices: number[], period: number): number | null {
  return rawCalculateSMA(prices, period);
}

export function classifyTrendRegime(
  price: number,
  sma50: number,
  sma200: number
): TrendRegime {
  return rawClassifyTrendRegime(price, sma50, sma200) as TrendRegime;
}

export function calculateRSI14(prices: number[], period = 14): number {
  return rawCalculateRSI14(prices, period);
}

export function classifyRsiZone(rsi: number): string {
  return rawClassifyRsiZone(rsi);
}

export function calculateSupportResistance(prices: number[]): {
  support1Usd: number;
  support2Usd: number;
  resistance1Usd: number;
  resistance2Usd: number;
} {
  return rawCalculateSupportResistance(prices);
}

export function calculateVolatility30d(prices: number[]): number {
  return rawCalculateVolatility30d(prices);
}

export function classifyVolatility(volatilityPct: number): VolatilityCategory {
  return rawClassifyVolatility(volatilityPct) as VolatilityCategory;
}

export function calculateAthDrawdown(currentPrice: number, athPrice: number): number {
  return rawCalculateAthDrawdown(currentPrice, athPrice);
}

export function calculateDcaScore(params: {
  rsi14: number;
  price: number;
  sma200: number;
  fearGreedValue: number;
  athDrawdownPct: number;
}): DcaScore {
  return rawCalculateDcaScore(params) as DcaScore;
}

export function classifyDcaZone(totalScore: number): DcaZoneLabel {
  return rawClassifyDcaZone(totalScore) as DcaZoneLabel;
}

export function getBuffettSentimentLens(fearGreedValue: number): string {
  return rawGetBuffettSentimentLens(fearGreedValue);
}

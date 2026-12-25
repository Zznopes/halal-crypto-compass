import type {
  AllowedCoinId,
  DailyAnalysisSnapshot,
  HistoryLogEntry,
  PurchaseEntry,
  SpotPriceAlert,
  SwingSimPortfolioState,
  SwingSimTradeEntry,
} from '../types/market';
import {
  sanitizeFiniteNumber as rawSanitizeFiniteNumber,
  clampFiniteNumber as rawClampFiniteNumber,
  sanitizePlainText as rawSanitizePlainText,
  sanitizeReportFilename as rawSanitizeReportFilename,
  createSafeId as rawCreateSafeId,
  parseSafePurchasesMap as rawParseSafePurchasesMap,
  parseSafeSwingState as rawParseSafeSwingState,
  parseSafeAcademyProgress as rawParseSafeAcademyProgress,
  parseSafePriceAlerts as rawParseSafePriceAlerts,
  validateSnapshotPayload as rawValidateSnapshotPayload,
  validateHistoryLogPayload as rawValidateHistoryLogPayload,
} from './securityCore.mjs';

export interface SavedCoinSwingState {
  simPortfolio: SwingSimPortfolioState & {
    startingBtc?: number;
    currentBtc?: number;
  };
  simTrades: SwingSimTradeEntry[];
}

export type SavedSwingMap = Partial<Record<AllowedCoinId, SavedCoinSwingState>>;

export function sanitizeFiniteNumber(
  value: unknown,
  options?: { min?: number; max?: number; fallback?: number }
): number {
  return rawSanitizeFiniteNumber(value, {
    min: options?.min ?? 0,
    max: options?.max ?? 1e12,
    fallback: options?.fallback ?? 0,
  });
}

export function clampFiniteNumber(
  value: unknown,
  options?: { min?: number; max?: number; fallback?: number }
): number {
  return rawClampFiniteNumber(value, {
    min: options?.min ?? 0,
    max: options?.max ?? 1e12,
    fallback: options?.fallback ?? 0,
  });
}

export function sanitizePlainText(value: unknown, maxLength = 80): string {
  return rawSanitizePlainText(value, maxLength);
}

export function sanitizeReportFilename(
  value: unknown,
  fallbackDate = 'daily-report'
): string {
  return rawSanitizeReportFilename(value, fallbackDate);
}

export function createSafeId(prefix = 'id'): string {
  return rawCreateSafeId(prefix);
}

export function parseSafePurchasesMap(
  rawJson: string | null
): Record<AllowedCoinId, PurchaseEntry[]> {
  return rawParseSafePurchasesMap(rawJson ?? '') as Record<
    AllowedCoinId,
    PurchaseEntry[]
  >;
}

export function parseSafeSwingState(rawJson: string | null): SavedSwingMap {
  return rawParseSafeSwingState(rawJson ?? '') as SavedSwingMap;
}

export function parseSafeAcademyProgress(
  rawJson: string | null,
  validModuleIds: readonly string[]
): string[] {
  return rawParseSafeAcademyProgress(rawJson ?? '', [...validModuleIds]) as string[];
}

export function parseSafePriceAlerts(rawJson: string | null): SpotPriceAlert[] {
  return rawParseSafePriceAlerts(rawJson ?? '') as SpotPriceAlert[];
}

export function validateSnapshotPayload(raw: unknown): DailyAnalysisSnapshot | null {
  return rawValidateSnapshotPayload(raw) as DailyAnalysisSnapshot | null;
}

export function validateHistoryLogPayload(raw: unknown): HistoryLogEntry[] {
  return rawValidateHistoryLogPayload(raw) as HistoryLogEntry[];
}

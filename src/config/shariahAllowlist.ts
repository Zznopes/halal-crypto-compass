import type { AllowedCoinId, AllowedSymbol, ShariahCoinConfig } from '../types/market';
import {
  SHARIAH_ALLOWLIST as RAW_ALLOWLIST,
  ALLOWED_COIN_IDS as RAW_IDS,
  ALLOWED_SYMBOLS as RAW_SYMBOLS,
  EXPLICITLY_BLOCKED_EXAMPLES,
  isAllowedCoinId as rawIsAllowedCoinId,
  isAllowedSymbol as rawIsAllowedSymbol,
  assertAllowedCoinId as rawAssertAllowedCoinId,
  assertAllowedSymbol as rawAssertAllowedSymbol,
  filterStrictlyAllowedCoins as rawFilterStrictlyAllowedCoins,
  getAllowedCoinById as rawGetAllowedCoinById,
} from './shariahAllowlistCore.mjs';

export const SHARIAH_ALLOWLIST = RAW_ALLOWLIST as readonly ShariahCoinConfig[];
export const ALLOWED_COIN_IDS = RAW_IDS as readonly AllowedCoinId[];
export const ALLOWED_SYMBOLS = RAW_SYMBOLS as readonly AllowedSymbol[];
export { EXPLICITLY_BLOCKED_EXAMPLES };

export function isAllowedCoinId(id: string): id is AllowedCoinId {
  return rawIsAllowedCoinId(id);
}

export function isAllowedSymbol(symbol: string): symbol is AllowedSymbol {
  return rawIsAllowedSymbol(symbol);
}

export function assertAllowedCoinId(id: string): AllowedCoinId {
  return rawAssertAllowedCoinId(id) as AllowedCoinId;
}

export function assertAllowedSymbol(symbol: string): AllowedSymbol {
  return rawAssertAllowedSymbol(symbol) as AllowedSymbol;
}

export function filterStrictlyAllowedCoins<T>(
  items: T[],
  getId: (item: T) => string
): T[] {
  return rawFilterStrictlyAllowedCoins(items, getId) as T[];
}

export function getAllowedCoinById(id: AllowedCoinId): ShariahCoinConfig {
  return rawGetAllowedCoinById(id) as ShariahCoinConfig;
}

import type { AllowedCoinId } from '../types/market';
import {
  LUNO_HATA_RESEARCH_META as RAW_META,
  COIN_GUIDE_CATEGORIES as RAW_CATEGORIES,
  LUNO_HATA_SHARIAH_COINS as RAW_COINS,
  filterCoinGuideProfiles as rawFilterCoinGuideProfiles,
  groupCoinsByCategory as rawGroupCoinsByCategory,
} from './lunoHataCoinGuideCore.mjs';

export type CoinFunctionalCategoryId =
  | 'digital-money-payments'
  | 'cross-border-remittance'
  | 'smart-contract-l1'
  | 'multichain-scaling'
  | 'web3-infrastructure-dex-identity';

export type ExchangeFilterMode = 'ALL' | 'BOTH' | 'LUNO' | 'HATA' | 'HATA_ONLY';

export interface LunoHataResearchMeta {
  lunoTotalMyrCoins: number;
  lunoShariahCoins: number;
  hataOrderbookMyrCoins: number;
  hataInstantBuyMyrCoins: number;
  hataShariahCoins: number;
  combinedShariahCoins: number;
  sharedOnBothApps: number;
  hataExclusiveCoins: number;
  lastVerifiedLabel: string;
}

export interface CoinGuideCategory {
  id: CoinFunctionalCategoryId;
  number: number;
  title: string;
  shortLabel: string;
  summary: string;
  howSimilarAndDifferent: string;
}

export interface LunoHataCoinProfile {
  id: string;
  symbol: string;
  name: string;
  categoryId: CoinFunctionalCategoryId;
  brandColor: string;
  glyph: string;
  launchYear: number;
  consensus: string;
  supplyModel: string;
  lunoMalaysia: boolean;
  hataMalaysia: boolean;
  coreWatchlistCoinId: AllowedCoinId | null;
  sacMeeting: string;
  tagline: string;
  realWorldAnalogy: string;
  whatItActuallyIs: string;
  tokenUtility: string;
  howItComparesToPeers: string;
  shariahRationale: string;
  investorRisks: string;
}

export interface GroupedCoinGuideCategory {
  category: CoinGuideCategory;
  coins: LunoHataCoinProfile[];
}

export const LUNO_HATA_RESEARCH_META = RAW_META as LunoHataResearchMeta;
export const COIN_GUIDE_CATEGORIES = RAW_CATEGORIES as readonly CoinGuideCategory[];
export const LUNO_HATA_SHARIAH_COINS = RAW_COINS as readonly LunoHataCoinProfile[];

export function filterCoinGuideProfiles(params: {
  coins?: readonly LunoHataCoinProfile[];
  exchangeFilter?: ExchangeFilterMode;
  categoryFilter?: CoinFunctionalCategoryId | 'ALL';
  query?: string;
}): LunoHataCoinProfile[] {
  return rawFilterCoinGuideProfiles({
    coins: (params.coins ?? LUNO_HATA_SHARIAH_COINS) as unknown as typeof RAW_COINS,
    exchangeFilter: params.exchangeFilter ?? 'ALL',
    categoryFilter: params.categoryFilter ?? 'ALL',
    query: params.query ?? '',
  }) as LunoHataCoinProfile[];
}

export function groupCoinsByCategory(
  coins: readonly LunoHataCoinProfile[] = LUNO_HATA_SHARIAH_COINS
): GroupedCoinGuideCategory[] {
  return rawGroupCoinsByCategory(
    coins as unknown as typeof RAW_COINS
  ) as GroupedCoinGuideCategory[];
}

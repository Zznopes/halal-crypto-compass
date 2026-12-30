export type AllowedCoinId =
  | 'bitcoin'
  | 'ethereum'
  | 'solana'
  | 'ripple'
  | 'cardano'
  | 'chainlink'
  | 'litecoin';

export type AllowedSymbol = 'BTC' | 'ETH' | 'SOL' | 'XRP' | 'ADA' | 'LINK' | 'LTC';

export type CurrencyCode = 'MYR' | 'USD';
export type ThemeMode = 'light' | 'dark';

export type TabId =
  | 'overview'
  | 'deep-dive'
  | 'coin-guide'
  | 'buy-calculator'
  | 'shariah'
  | 'academy'
  | 'automation';

export type PriceDirection = 'up' | 'down' | 'flat';

export type LivePriceSource = 'coingecko' | 'binance' | 'snapshot';

export interface SpotPriceAlert {
  id: string;
  coinId: AllowedCoinId;
  currency: CurrencyCode;
  direction: 'above' | 'below';
  targetPrice: number;
  enabled: boolean;
  createdAt: string;
}

export interface PurchaseEntry {
  id: string;
  coinId: AllowedCoinId;
  currency: CurrencyCode;
  amount: number;
  unitRate: number;
  totalSpent: number;
  buyFeePct: number;
  note?: string;
  createdAt: string;
}

export interface NormalizedPurchaseEntry extends PurchaseEntry {
  convertedUnitRate: number;
  convertedTotalSpent: number;
  convertedBuyFeeAmount: number;
  convertedTotalCost: number;
  currentLotValue: number;
  lotPnl: number;
  lotPnlPct: number;
}

export interface PurchasePortfolioSummary {
  purchaseCount: number;
  totalCoins: number;
  totalSpentWithoutFees: number;
  totalBuyFees: number;
  totalCost: number;
  averageBuyPrice: number;
  breakEvenPrice: number;
  currentValueGross: number;
  currentValueNet: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  priceDeltaToBreakEven: number;
  pctGainNeededToBreakEven: number;
  isInProfit: boolean;
  entries: NormalizedPurchaseEntry[];
}

export interface ProfitTargetProjection {
  targetProfitPct: number;
  requiredPrice: number;
  pctMoveFromCurrent: number | null;
  projectedGrossValue: number;
  projectedNetValue: number;
  projectedNetProfit: number;
}

export interface PortfolioCoinBreakdown {
  coinId: AllowedCoinId;
  symbol: AllowedSymbol;
  name: string;
  purchaseCount: number;
  totalCoins: number;
  totalCost: number;
  breakEvenPrice: number;
  currentPrice: number;
  currentValueNet: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  allocationPct: number;
}

export interface UnifiedPortfolioSummary {
  activeCoinCount: number;
  totalPurchases: number;
  totalCost: number;
  totalLiveValue: number;
  totalLiveValueMyr: number;
  totalUnrealizedPnl: number;
  totalUnrealizedPnlPct: number;
  breakdown: PortfolioCoinBreakdown[];
}

export interface NextBuySimulationResult {
  addedCoins: number;
  nextSpend: number;
  nextBuyPrice: number;
  oldBreakEvenPrice: number;
  newBreakEvenPrice: number;
  breakEvenDelta: number;
  breakEvenDeltaPct: number;
  oldTotalCoins: number;
  newTotalCoins: number;
  oldTotalCost: number;
  newTotalCost: number;
  newPctGainNeededToBreakEven: number;
  improvesBreakEven: boolean;
}

export type SwingPortionPct = 25 | 50 | 100;

export interface SwingStressTestResult {
  portionFraction: number;
  soldCoins: number;
  keptCoins: number;
  cashFromSell: number;
  soldPortionCostBasis: number;
  lockedInPnl: number;
  lockedInPnlPct: number;
  reboughtCoins: number;
  newTotalCoins: number;
  coinDelta: number;
  effectiveGainPct: number;
  oldBreakEvenPrice: number;
  newBreakEvenPrice: number;
  valueAtReferenceNow: number;
  targetCoinsAtReference: number;
  netGrowthPerScalpSwingPct: number;
  consecutiveSwingsNeeded: number | null;
  alreadyAtCapitalTarget: boolean;
  feeExceedsScalp: boolean;
  breakoutPrice10Pct: number;
  hodlValueAtBreakout: number;
  swingCashSideValueAtBreakout: number;
  missedBreakoutLoss: number;
  coinsLostIfFomoRebuy: number;
}

export interface SwingSimPortfolioState {
  startingCoins: number;
  currentCoins: number;
  virtualCashUsd: number;
  feePercent: number;
  cashPoolAvgNetSellPriceUsd: number;
  wins: number;
  completedCycles: number;
}

export interface SwingSimTradeEntry {
  id: string;
  timestamp: string;
  type: 'SELL' | 'BUY';
  portion: '25%' | '50%' | '100%';
  priceUsd: number;
  coinAmount: number;
  usdValue: number;
  feePercent: number;
  cycleOutcome?: 'WIN' | 'LOSS';
  cycleCoinDelta?: number;
}

export interface SwingSimBenchmarkResult {
  simTotalValue: number;
  hodlTotalValue: number;
  edgeVsHodl: number;
  edgeVsHodlPct: number;
  virtualCashInCurrency: number;
  simCoinValueInCurrency: number;
  coinDeltaVsHodl: number;
  winRatePct: number | null;
}

export type DataStatus = 'live' | 'cached_fallback';

export type TrendRegime =
  | 'Uptrend (Bullish Structure)'
  | 'Downtrend (Bearish Structure)'
  | 'Pullback in Long-Term Uptrend'
  | 'Recovery Attempt Below Long-Term Trend';

export type VolatilityCategory =
  | 'Moderate (<50%)'
  | 'Elevated (50%–80%)'
  | 'High (>80%)';

export type DcaZoneLabel =
  | 'Strong Accumulation Zone'
  | 'Steady DCA Zone'
  | 'Neutral / Hold Zone'
  | 'Overheated / Caution Zone';

export interface ShariahCoinConfig {
  id: AllowedCoinId;
  symbol: AllowedSymbol;
  name: string;
  tier: string;
  tierGroup: 'Tier 1' | 'Tier 2';
  sacMeeting: string;
  shariahStatus: string;
  coreUtility: string;
  screeningRationale: string;
}

export interface TechnicalIndicators {
  sma20: number;
  sma50: number;
  sma200: number;
  rsi14: number;
  rsiLabel: string;
  trendRegime: TrendRegime;
  volatility30dPct: number;
  volatilityCategory: VolatilityCategory;
  support1Usd: number;
  support2Usd: number;
  resistance1Usd: number;
  resistance2Usd: number;
}

export interface DcaScoreBreakdown {
  rsiPts: number;
  sma200Pts: number;
  sentimentPts: number;
  drawdownPts: number;
}

export interface DcaScore {
  total: number;
  zone: DcaZoneLabel;
  breakdown: DcaScoreBreakdown;
}

export interface HistoryPoint90d {
  date: string;
  priceUsd: number;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
}

export interface CoinAnalysis {
  id: AllowedCoinId;
  symbol: AllowedSymbol;
  name: string;
  tier: string;
  shariahStatus: string;
  priceUsd: number;
  priceMyr: number;
  change24h: number;
  change7d: number;
  change30d: number;
  change1y: number | null;
  marketCapUsd: number;
  volume24hUsd: number;
  circulatingSupply: number;
  maxSupply: number | null;
  athUsd: number;
  athDrawdownPct: number;
  indicators: TechnicalIndicators;
  dcaScore: DcaScore;
  plainEnglishSummary: string;
  history90d: HistoryPoint90d[];
}

export interface MarketSentiment {
  fearGreedValue: number;
  fearGreedLabel: string;
  sevenDayTrend: number[];
  buffettLens: string;
}

export interface ExecutiveSummary {
  headline: string;
  bulletInsights: string[];
}

export interface SourceHealth {
  coingeckoStatus: 'ok' | 'degraded' | 'fallback';
  coingeckoLatencyMs: number;
  fearGreedStatus: 'ok' | 'fallback';
  fearGreedLatencyMs: number;
}

export interface DailyAnalysisSnapshot {
  generatedAt: string;
  timezone: string;
  usdToMyr: number;
  dataStatus: DataStatus;
  sourceHealth?: SourceHealth;
  marketSentiment: MarketSentiment;
  executiveSummary: ExecutiveSummary;
  reportFilename?: string;
  dailyReportMarkdown?: string;
  coins: CoinAnalysis[];
}

export interface HistoryLogEntry {
  date: string;
  generatedAt: string;
  dataStatus: DataStatus;
  usdToMyr: number;
  fearGreedValue: number;
  fearGreedLabel: string;
  btcPriceUsd: number;
  btcPriceMyr: number;
  ethPriceUsd: number;
  ethPriceMyr: number;
  topDcaCoinSymbol: AllowedSymbol;
  topDcaScore: number;
  reportFilename: string;
}

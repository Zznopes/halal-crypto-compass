import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  AllowedCoinId,
  CoinAnalysis,
  CurrencyCode,
  DailyAnalysisSnapshot,
  HistoryLogEntry,
  LivePriceSource,
  PriceDirection,
  PurchaseEntry,
  SpotPriceAlert,
  TabId,
  ThemeMode,
  UnifiedPortfolioSummary,
} from '../types/market';
import {
  ALLOWED_COIN_IDS,
  SHARIAH_ALLOWLIST,
  isAllowedCoinId,
} from '../config/shariahAllowlist';
import {
  calculateAthDrawdown,
  calculateDcaScore,
  classifyTrendRegime,
} from '../utils/indicators';
import { calculateUnifiedPortfolioSummary } from '../utils/purchaseCalc';
import {
  clampFiniteNumber,
  createSafeId,
  parseSafePriceAlerts,
  parseSafePurchasesMap,
  sanitizeFiniteNumber,
  validateHistoryLogPayload,
  validateSnapshotPayload,
} from '../utils/security';

interface AppContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  hideBalances: boolean;
  toggleHideBalances: () => void;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  selectedCoinId: AllowedCoinId;
  selectCoinForDeepDive: (coinId: AllowedCoinId) => void;
  walletCoinId: AllowedCoinId;
  setWalletCoinId: (coinId: AllowedCoinId) => void;
  openCoinWallet: (coinId: AllowedCoinId) => void;
  snapshot: DailyAnalysisSnapshot | null;
  historyLog: HistoryLogEntry[];
  isLoadingInitial: boolean;
  isRefreshingLive: boolean;
  lastLiveSpotRefresh: string | null;
  liveRefreshError: string | null;
  livePriceSource: LivePriceSource;
  autoRefreshEnabled: boolean;
  toggleAutoRefresh: () => void;
  secondsUntilNextRefresh: number;
  priceDirections: Partial<Record<AllowedCoinId, PriceDirection>>;
  refreshLiveSpotPrices: () => Promise<void>;
  purchasesByCoin: Record<AllowedCoinId, PurchaseEntry[]>;
  setPurchasesByCoin: React.Dispatch<
    React.SetStateAction<Record<AllowedCoinId, PurchaseEntry[]>>
  >;
  sellFeePctInput: string;
  setSellFeePctInput: (val: string) => void;
  unifiedPortfolio: UnifiedPortfolioSummary;
  zakatSyncedHoldingsMyr: number | null;
  sendPortfolioValueToZakat: (valueMyr: number) => void;
  clearZakatSync: () => void;
  priceAlerts: SpotPriceAlert[];
  triggeredAlerts: SpotPriceAlert[];
  addPriceAlert: (params: {
    coinId: AllowedCoinId;
    currency: CurrencyCode;
    direction: 'above' | 'below';
    targetPrice: number;
  }) => boolean;
  togglePriceAlert: (id: string) => void;
  deletePriceAlert: (id: string) => void;
  isAlertsOpen: boolean;
  setIsAlertsOpen: (open: boolean) => void;
  isAboutOpen: boolean;
  setIsAboutOpen: (open: boolean) => void;
  exportLocalDataJson: () => string;
  clearAllLocalData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LS_CURRENCY_KEY = 'hcc_currency';
const LS_THEME_KEY = 'hcc_theme_luno_v3';
const LS_AUTO_REFRESH_KEY = 'hcc_auto_refresh';
const LS_HIDE_BALANCES_KEY = 'hcc_hide_balances_v1';
const LS_PURCHASES_KEY = 'hcc_spot_purchases_v1';
const LS_SELL_FEE_KEY = 'hcc_spot_sell_fee_pct';
const LS_ALERTS_KEY = 'hcc_price_alerts_v1';
const LS_SWING_SIM_KEY = 'hcc_swing_sim_v1';
const LS_ACADEMY_PROGRESS_KEY = 'hcc_academy_progress_v1';
const LS_CHECKLIST_KEY = 'hcc_checklist_v1';
const LS_GOLD_MYR_KEY = 'hcc_zakat_gold_myr_g';

const AUTO_REFRESH_INTERVAL_SECONDS = 60;
const MANUAL_REFRESH_COOLDOWN_MS = 15_000;
const FETCH_TIMEOUT_MS = 10_000;
const MAX_SPOT_PRICE = 1e12;

// Strictly allowlisted 7 SAC-verified coins mapped to Binance spot USDT pairs (fallback only)
const BINANCE_SYMBOL_TO_COIN_ID: Record<string, AllowedCoinId> = {
  BTCUSDT: 'bitcoin',
  ETHUSDT: 'ethereum',
  SOLUSDT: 'solana',
  XRPUSDT: 'ripple',
  ADAUSDT: 'cardano',
  LINKUSDT: 'chainlink',
  LTCUSDT: 'litecoin',
};

function createEmptyPurchasesMap(): Record<AllowedCoinId, PurchaseEntry[]> {
  return {
    bitcoin: [],
    ethereum: [],
    solana: [],
    ripple: [],
    cardano: [],
    chainlink: [],
    litecoin: [],
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function buildEmergencyFallbackSnapshot(): DailyAnalysisSnapshot {
  const nowIso = new Date().toISOString();
  const usdToMyr = 4.35;
  const coins: CoinAnalysis[] = SHARIAH_ALLOWLIST.map((cfg) => ({
    id: cfg.id,
    symbol: cfg.symbol,
    name: cfg.name,
    tier: cfg.tier,
    shariahStatus: cfg.shariahStatus,
    priceUsd: cfg.id === 'bitcoin' ? 95000 : cfg.id === 'ethereum' ? 3400 : 100,
    priceMyr:
      (cfg.id === 'bitcoin' ? 95000 : cfg.id === 'ethereum' ? 3400 : 100) * usdToMyr,
    change24h: 0,
    change7d: 0,
    change30d: 0,
    change1y: 0,
    marketCapUsd: 0,
    volume24hUsd: 0,
    circulatingSupply: 0,
    maxSupply: cfg.id === 'bitcoin' ? 21000000 : cfg.id === 'litecoin' ? 84000000 : null,
    athUsd: cfg.id === 'bitcoin' ? 108000 : cfg.id === 'ethereum' ? 4878 : 150,
    athDrawdownPct: -12,
    indicators: {
      sma20: cfg.id === 'bitcoin' ? 94000 : 100,
      sma50: cfg.id === 'bitcoin' ? 91000 : 98,
      sma200: cfg.id === 'bitcoin' ? 82000 : 90,
      rsi14: 50,
      rsiLabel: 'Neutral / Balanced',
      trendRegime: 'Uptrend (Bullish Structure)',
      volatility30dPct: 45,
      volatilityCategory: 'Moderate (<50%)',
      support1Usd: cfg.id === 'bitcoin' ? 89000 : 90,
      support2Usd: cfg.id === 'bitcoin' ? 80000 : 80,
      resistance1Usd: cfg.id === 'bitcoin' ? 99000 : 110,
      resistance2Usd: cfg.id === 'bitcoin' ? 108000 : 120,
    },
    dcaScore: {
      total: 52,
      zone: 'Neutral / Hold Zone',
      breakdown: {
        rsiPts: 15,
        sma200Pts: 10,
        sentimentPts: 12.5,
        drawdownPts: 14,
      },
    },
    plainEnglishSummary:
      'Run `node scripts/daily_update.mjs` or tap "Refresh" to populate live market analysis.',
    history90d: [],
  }));

  return {
    generatedAt: nowIso,
    timezone: 'Asia/Kuala_Lumpur',
    usdToMyr,
    dataStatus: 'cached_fallback',
    marketSentiment: {
      fearGreedValue: 50,
      fearGreedLabel: 'Neutral',
      sevenDayTrend: [50, 50, 50, 50, 50, 50, 50],
      buffettLens:
        'Sentiment is balanced. Stick to fundamental analysis and scheduled DCA discipline.',
    },
    executiveSummary: {
      headline: 'Waiting for Daily Analysis Snapshot',
      bulletInsights: [
        'Run `node scripts/daily_update.mjs` to generate today’s full 220-day technical analysis.',
      ],
    },
    coins,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(LS_CURRENCY_KEY);
      return saved === 'USD' || saved === 'MYR' ? saved : 'MYR';
    } catch {
      return 'MYR';
    }
  });

  // Luno Crisp Light Mode default (Option A); users can toggle Deep Navy Dark Mode anytime
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(LS_THEME_KEY);
      return saved === 'dark' || saved === 'light' ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  const [hideBalances, setHideBalances] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LS_HIDE_BALANCES_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedCoinId, setSelectedCoinId] = useState<AllowedCoinId>('bitcoin');
  const [walletCoinId, setWalletCoinId] = useState<AllowedCoinId>('bitcoin');
  const [snapshot, setSnapshot] = useState<DailyAnalysisSnapshot | null>(null);
  const [historyLog, setHistoryLog] = useState<HistoryLogEntry[]>([]);
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(true);
  const [isRefreshingLive, setIsRefreshingLive] = useState<boolean>(false);
  const [lastLiveSpotRefresh, setLastLiveSpotRefresh] = useState<string | null>(null);
  const [liveRefreshError, setLiveRefreshError] = useState<string | null>(null);
  const [livePriceSource, setLivePriceSource] = useState<LivePriceSource>('snapshot');
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LS_AUTO_REFRESH_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [secondsUntilNextRefresh, setSecondsUntilNextRefresh] = useState<number>(
    AUTO_REFRESH_INTERVAL_SECONDS
  );
  const [priceDirections, setPriceDirections] = useState<
    Partial<Record<AllowedCoinId, PriceDirection>>
  >({});

  const [purchasesByCoin, setPurchasesByCoin] = useState<
    Record<AllowedCoinId, PurchaseEntry[]>
  >(() => {
    try {
      return parseSafePurchasesMap(localStorage.getItem(LS_PURCHASES_KEY));
    } catch {
      return createEmptyPurchasesMap();
    }
  });

  const [sellFeePctInput, setSellFeePctInputState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LS_SELL_FEE_KEY);
      if (saved === null) return '0';
      const clamped = clampFiniteNumber(saved, { min: 0, max: 20, fallback: 0 });
      return String(clamped);
    } catch {
      return '0';
    }
  });

  const [priceAlerts, setPriceAlerts] = useState<SpotPriceAlert[]>(() => {
    try {
      return parseSafePriceAlerts(localStorage.getItem(LS_ALERTS_KEY));
    } catch {
      return [];
    }
  });

  const [zakatSyncedHoldingsMyr, setZakatSyncedHoldingsMyr] = useState<number | null>(null);
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);

  const isRefreshingRef = useRef<boolean>(false);
  const hasTriggeredInitialLiveRef = useRef<boolean>(false);
  const lastRefreshTimestampMsRef = useRef<number>(0);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(LS_THEME_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_PURCHASES_KEY, JSON.stringify(purchasesByCoin));
    } catch {
      // ignore storage quota errors
    }
  }, [purchasesByCoin]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_ALERTS_KEY, JSON.stringify(priceAlerts));
    } catch {
      // ignore storage quota errors
    }
  }, [priceAlerts]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_SELL_FEE_KEY, sellFeePctInput);
    } catch {
      // ignore
    }
  }, [sellFeePctInput]);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(LS_CURRENCY_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleHideBalances = useCallback(() => {
    setHideBalances((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LS_HIDE_BALANCES_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setSellFeePctInput = useCallback((val: string) => {
    if (val === '') {
      setSellFeePctInputState('');
      return;
    }
    const num = Number(val);
    if (!Number.isFinite(num)) return;
    setSellFeePctInputState(String(Math.min(20, Math.max(0, num))));
  }, []);

  const toggleAutoRefresh = useCallback(() => {
    setAutoRefreshEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LS_AUTO_REFRESH_KEY, String(next));
      } catch {
        // ignore
      }
      if (next) {
        setSecondsUntilNextRefresh(AUTO_REFRESH_INTERVAL_SECONDS);
      }
      return next;
    });
  }, []);

  const selectCoinForDeepDive = useCallback((coinId: AllowedCoinId) => {
    if (!isAllowedCoinId(coinId)) return;
    setSelectedCoinId(coinId);
    setActiveTab('deep-dive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openCoinWallet = useCallback((coinId: AllowedCoinId) => {
    if (!isAllowedCoinId(coinId)) return;
    setWalletCoinId(coinId);
    setActiveTab('buy-calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const sendPortfolioValueToZakat = useCallback((valueMyr: number) => {
    if (!Number.isFinite(valueMyr) || valueMyr < 0) return;
    setZakatSyncedHoldingsMyr(Number(valueMyr.toFixed(2)));
    setActiveTab('shariah');
    window.setTimeout(() => {
      const el = document.getElementById('zakat-calculator-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  }, []);

  const clearZakatSync = useCallback(() => {
    setZakatSyncedHoldingsMyr(null);
  }, []);

  const addPriceAlert = useCallback(
    (params: {
      coinId: AllowedCoinId;
      currency: CurrencyCode;
      direction: 'above' | 'below';
      targetPrice: number;
    }): boolean => {
      if (!isAllowedCoinId(params.coinId)) return false;
      const safeTarget = sanitizeFiniteNumber(params.targetPrice, {
        min: 1e-12,
        max: MAX_SPOT_PRICE,
        fallback: 0,
      });
      if (safeTarget <= 0) return false;
      const alert: SpotPriceAlert = {
        id: createSafeId('alert'),
        coinId: params.coinId,
        currency: params.currency === 'USD' ? 'USD' : 'MYR',
        direction: params.direction === 'above' ? 'above' : 'below',
        targetPrice: safeTarget,
        enabled: true,
        createdAt: new Date().toISOString(),
      };
      setPriceAlerts((prev) => [alert, ...prev].slice(0, 25));
      return true;
    },
    []
  );

  const togglePriceAlert = useCallback((id: string) => {
    setPriceAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  }, []);

  const deletePriceAlert = useCallback((id: string) => {
    setPriceAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const exportLocalDataJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'HalalCrypto Compass',
        currency,
        purchasesByCoin,
        priceAlerts,
      },
      null,
      2
    );
  }, [currency, purchasesByCoin, priceAlerts]);

  const clearAllLocalData = useCallback(() => {
    const empty = createEmptyPurchasesMap();
    setPurchasesByCoin(empty);
    setPriceAlerts([]);
    setSellFeePctInputState('0');
    setZakatSyncedHoldingsMyr(null);
    setHideBalances(false);
    try {
      const keys = [
        LS_PURCHASES_KEY,
        LS_SELL_FEE_KEY,
        LS_ALERTS_KEY,
        LS_SWING_SIM_KEY,
        LS_ACADEMY_PROGRESS_KEY,
        LS_CHECKLIST_KEY,
        LS_GOLD_MYR_KEY,
        LS_HIDE_BALANCES_KEY,
      ];
      for (const k of keys) {
        localStorage.removeItem(k);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      setIsLoadingInitial(true);
      try {
        const [latestRes, historyRes] = await Promise.all([
          fetchWithTimeout('./data/latest_analysis.json', { cache: 'no-cache' }, 8000),
          fetchWithTimeout('./data/history_log.json', { cache: 'no-cache' }, 8000).catch(
            () => null
          ),
        ]);

        if (!cancelled && latestRes.ok) {
          const parsedRaw = await latestRes.json();
          const validated = validateSnapshotPayload(parsedRaw);
          if (validated) {
            setSnapshot(validated);
          } else {
            setSnapshot(buildEmergencyFallbackSnapshot());
          }
        } else if (!cancelled) {
          setSnapshot(buildEmergencyFallbackSnapshot());
        }

        if (!cancelled && historyRes && historyRes.ok) {
          const histRaw = await historyRes.json();
          setHistoryLog(validateHistoryLogPayload(histRaw));
        }
      } catch {
        if (!cancelled) {
          setSnapshot(buildEmergencyFallbackSnapshot());
        }
      } finally {
        if (!cancelled) {
          setIsLoadingInitial(false);
        }
      }
    }

    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchLiveSpotPrices = useCallback(async (force = false) => {
    if (isRefreshingRef.current) return;

    const nowMs = Date.now();
    if (
      !force &&
      lastRefreshTimestampMsRef.current > 0 &&
      nowMs - lastRefreshTimestampMsRef.current < MANUAL_REFRESH_COOLDOWN_MS
    ) {
      const waitSec = Math.ceil(
        (MANUAL_REFRESH_COOLDOWN_MS - (nowMs - lastRefreshTimestampMsRef.current)) / 1000
      );
      setLiveRefreshError(
        `Live prices were just refreshed — please wait ${waitSec}s to protect public API limits.`
      );
      return;
    }

    isRefreshingRef.current = true;
    setIsRefreshingLive(true);
    setLiveRefreshError(null);

    try {
      type SpotEntry = { usd: number; myr?: number; change24h?: number };
      const spotMap: Partial<Record<AllowedCoinId, SpotEntry>> = {};
      let resolvedSource: LivePriceSource = 'coingecko';

      // Primary: CoinGecko (returns both MYR and USD directly)
      try {
        const idsParam = ALLOWED_COIN_IDS.join(',');
        const url = `https://api.coingecko.com/api/v3/simple/price?ids=${idsParam}&vs_currencies=myr,usd&include_24hr_change=true`;
        const res = await fetchWithTimeout(url, {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) {
          throw new Error('COINGECKO_HTTP_ERROR');
        }
        const data = (await res.json()) as Record<string, Record<string, unknown>>;
        for (const id of ALLOWED_COIN_IDS) {
          const item = data?.[id];
          const usdVal = Number(item?.usd);
          const myrVal = Number(item?.myr);
          const changeVal = Number(item?.usd_24h_change);
          if (Number.isFinite(usdVal) && usdVal > 0 && usdVal <= MAX_SPOT_PRICE) {
            spotMap[id] = {
              usd: usdVal,
              myr:
                Number.isFinite(myrVal) && myrVal > 0 && myrVal <= MAX_SPOT_PRICE
                  ? myrVal
                  : undefined,
              change24h:
                Number.isFinite(changeVal) && Math.abs(changeVal) <= 1000
                  ? Number(changeVal.toFixed(2))
                  : undefined,
            };
          }
        }
      } catch {
        // Fallback: Binance public 24hr spot ticker for the 7 allowlisted pairs
        const symbolsParam = encodeURIComponent(
          JSON.stringify(Object.keys(BINANCE_SYMBOL_TO_COIN_ID))
        );
        const binanceUrl = `https://api.binance.com/api/v3/ticker/24hr?symbols=${symbolsParam}`;
        const bRes = await fetchWithTimeout(binanceUrl, {
          headers: { Accept: 'application/json' },
        });
        if (!bRes.ok) {
          throw new Error('SPOT_FEED_UNAVAILABLE');
        }
        const bData = (await bRes.json()) as Array<{
          symbol?: string;
          lastPrice?: string;
          priceChangePercent?: string;
        }>;
        if (!Array.isArray(bData)) {
          throw new Error('SPOT_FEED_MALFORMED');
        }
        resolvedSource = 'binance';
        for (const row of bData) {
          const coinId =
            typeof row?.symbol === 'string'
              ? BINANCE_SYMBOL_TO_COIN_ID[row.symbol]
              : undefined;
          const usd = Number(row?.lastPrice);
          const pct = Number(row?.priceChangePercent);
          if (coinId && Number.isFinite(usd) && usd > 0 && usd <= MAX_SPOT_PRICE) {
            spotMap[coinId] = {
              usd,
              change24h:
                Number.isFinite(pct) && Math.abs(pct) <= 1000
                  ? Number(pct.toFixed(2))
                  : undefined,
            };
          }
        }
      }

      if (Object.keys(spotMap).length === 0) {
        throw new Error('SPOT_FEED_EMPTY');
      }

      const nextDirections: Partial<Record<AllowedCoinId, PriceDirection>> = {};

      setSnapshot((prev) => {
        if (!prev) return prev;
        let nextUsdToMyr = prev.usdToMyr;
        const btcSpot = spotMap.bitcoin;
        if (btcSpot && btcSpot.myr && btcSpot.myr > 0 && btcSpot.usd > 0) {
          const implied = btcSpot.myr / btcSpot.usd;
          if (Number.isFinite(implied) && implied >= 1 && implied <= 20) {
            nextUsdToMyr = Number(implied.toFixed(4));
          }
        }

        const updatedCoins = prev.coins
          .filter((c) => isAllowedCoinId(c.id))
          .map((coin) => {
            const spot = spotMap[coin.id];
            if (!spot || !Number.isFinite(spot.usd) || spot.usd <= 0) return coin;

            const nextUsd = spot.usd;
            const nextMyr =
              spot.myr !== undefined && Number.isFinite(spot.myr) && spot.myr > 0
                ? spot.myr
                : nextUsd * nextUsdToMyr;
            const next24h =
              spot.change24h !== undefined && Number.isFinite(spot.change24h)
                ? spot.change24h
                : coin.change24h;

            if (nextUsd > coin.priceUsd + 1e-8) {
              nextDirections[coin.id] = 'up';
            } else if (nextUsd < coin.priceUsd - 1e-8) {
              nextDirections[coin.id] = 'down';
            } else {
              nextDirections[coin.id] = 'flat';
            }

            const nextAthUsd = Math.max(coin.athUsd, nextUsd);
            const nextAthDrawdown = calculateAthDrawdown(nextUsd, nextAthUsd);
            const nextTrend = classifyTrendRegime(
              nextUsd,
              coin.indicators.sma50,
              coin.indicators.sma200
            );
            const nextDca = calculateDcaScore({
              rsi14: coin.indicators.rsi14,
              price: nextUsd,
              sma200: coin.indicators.sma200,
              fearGreedValue: prev.marketSentiment.fearGreedValue,
              athDrawdownPct: nextAthDrawdown,
            });

            return {
              ...coin,
              priceUsd: nextUsd,
              priceMyr: nextMyr,
              change24h: next24h,
              athUsd: nextAthUsd,
              athDrawdownPct: nextAthDrawdown,
              indicators: {
                ...coin.indicators,
                trendRegime: nextTrend,
              },
              dcaScore: nextDca,
            };
          });

        return {
          ...prev,
          usdToMyr: nextUsdToMyr,
          coins: updatedCoins,
        };
      });

      lastRefreshTimestampMsRef.current = Date.now();
      setPriceDirections(nextDirections);
      setLivePriceSource(resolvedSource);
      setLastLiveSpotRefresh(new Date().toISOString());
    } catch {
      setLiveRefreshError(
        'Live spot feed is temporarily rate-limited or unreachable. Displaying verified snapshot data.'
      );
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshingLive(false);
      setSecondsUntilNextRefresh(AUTO_REFRESH_INTERVAL_SECONDS);
    }
  }, []);

  const refreshLiveSpotPrices = useCallback(async () => {
    await fetchLiveSpotPrices(false);
  }, [fetchLiveSpotPrices]);

  // Trigger an initial live spot fetch once the static snapshot finishes loading
  useEffect(() => {
    if (!isLoadingInitial && snapshot && !hasTriggeredInitialLiveRef.current) {
      hasTriggeredInitialLiveRef.current = true;
      void fetchLiveSpotPrices(true);
    }
  }, [isLoadingInitial, snapshot, fetchLiveSpotPrices]);

  // 60-second automatic live price refresh loop (pauses cleanly when tab is hidden)
  useEffect(() => {
    if (!autoRefreshEnabled || isLoadingInitial) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSecondsUntilNextRefresh((prev) => {
        if (prev <= 1) {
          void fetchLiveSpotPrices(true);
          return AUTO_REFRESH_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [autoRefreshEnabled, isLoadingInitial, fetchLiveSpotPrices]);

  const sellFeePct = clampFiniteNumber(sellFeePctInput, {
    min: 0,
    max: 20,
    fallback: 0,
  });

  const unifiedPortfolio = useMemo<UnifiedPortfolioSummary>(
    () =>
      calculateUnifiedPortfolioSummary({
        purchasesByCoin,
        coins: snapshot?.coins ?? [],
        targetCurrency: currency,
        usdToMyr: snapshot?.usdToMyr ?? 4.35,
        sellFeePct,
      }),
    [purchasesByCoin, snapshot?.coins, snapshot?.usdToMyr, currency, sellFeePct]
  );

  const triggeredAlerts = useMemo<SpotPriceAlert[]>(() => {
    if (!snapshot || priceAlerts.length === 0) return [];
    return priceAlerts.filter((alert) => {
      if (!alert.enabled) return false;
      const coin = snapshot.coins.find((c) => c.id === alert.coinId);
      if (!coin) return false;
      const liveVal = alert.currency === 'MYR' ? coin.priceMyr : coin.priceUsd;
      if (!Number.isFinite(liveVal) || liveVal <= 0) return false;
      return alert.direction === 'above'
        ? liveVal >= alert.targetPrice
        : liveVal <= alert.targetPrice;
    });
  }, [snapshot, priceAlerts]);

  const value = useMemo<AppContextValue>(
    () => ({
      currency,
      setCurrency,
      theme,
      toggleTheme,
      hideBalances,
      toggleHideBalances,
      activeTab,
      setActiveTab,
      selectedCoinId,
      selectCoinForDeepDive,
      walletCoinId,
      setWalletCoinId,
      openCoinWallet,
      snapshot,
      historyLog,
      isLoadingInitial,
      isRefreshingLive,
      lastLiveSpotRefresh,
      liveRefreshError,
      livePriceSource,
      autoRefreshEnabled,
      toggleAutoRefresh,
      secondsUntilNextRefresh,
      priceDirections,
      refreshLiveSpotPrices,
      purchasesByCoin,
      setPurchasesByCoin,
      sellFeePctInput,
      setSellFeePctInput,
      unifiedPortfolio,
      zakatSyncedHoldingsMyr,
      sendPortfolioValueToZakat,
      clearZakatSync,
      priceAlerts,
      triggeredAlerts,
      addPriceAlert,
      togglePriceAlert,
      deletePriceAlert,
      isAlertsOpen,
      setIsAlertsOpen,
      isAboutOpen,
      setIsAboutOpen,
      exportLocalDataJson,
      clearAllLocalData,
    }),
    [
      currency,
      setCurrency,
      theme,
      toggleTheme,
      hideBalances,
      toggleHideBalances,
      activeTab,
      selectedCoinId,
      selectCoinForDeepDive,
      walletCoinId,
      openCoinWallet,
      snapshot,
      historyLog,
      isLoadingInitial,
      isRefreshingLive,
      lastLiveSpotRefresh,
      liveRefreshError,
      livePriceSource,
      autoRefreshEnabled,
      toggleAutoRefresh,
      secondsUntilNextRefresh,
      priceDirections,
      refreshLiveSpotPrices,
      purchasesByCoin,
      sellFeePctInput,
      setSellFeePctInput,
      unifiedPortfolio,
      zakatSyncedHoldingsMyr,
      sendPortfolioValueToZakat,
      clearZakatSync,
      priceAlerts,
      triggeredAlerts,
      addPriceAlert,
      togglePriceAlert,
      deletePriceAlert,
      isAlertsOpen,
      isAboutOpen,
      exportLocalDataJson,
      clearAllLocalData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}

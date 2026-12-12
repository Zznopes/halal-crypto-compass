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
  TabId,
  ThemeMode,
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

interface AppContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  selectedCoinId: AllowedCoinId;
  selectCoinForDeepDive: (coinId: AllowedCoinId) => void;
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
  zakatSyncedHoldingsMyr: number | null;
  sendPortfolioValueToZakat: (valueMyr: number) => void;
  clearZakatSync: () => void;
  isAboutOpen: boolean;
  setIsAboutOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LS_CURRENCY_KEY = 'hcc_currency';
const LS_THEME_KEY = 'hcc_theme_v2';
const LS_AUTO_REFRESH_KEY = 'hcc_auto_refresh';
const AUTO_REFRESH_INTERVAL_SECONDS = 60;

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
      'Run `node scripts/daily_update.mjs` or click "Refresh Live Spot Prices" to populate live market analysis.',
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

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(LS_THEME_KEY);
      return saved === 'dark' || saved === 'light' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedCoinId, setSelectedCoinId] = useState<AllowedCoinId>('bitcoin');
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
  const [zakatSyncedHoldingsMyr, setZakatSyncedHoldingsMyr] = useState<number | null>(null);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);

  const isRefreshingRef = useRef<boolean>(false);
  const hasTriggeredInitialLiveRef = useRef<boolean>(false);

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

  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      setIsLoadingInitial(true);
      try {
        const [latestRes, historyRes] = await Promise.all([
          fetch('./data/latest_analysis.json', { cache: 'no-cache' }),
          fetch('./data/history_log.json', { cache: 'no-cache' }).catch(() => null),
        ]);

        if (!cancelled && latestRes.ok) {
          const parsed = (await latestRes.json()) as DailyAnalysisSnapshot;
          // Enforce strict Shariah allowlist on loaded JSON
          const filteredCoins = (parsed.coins || []).filter((c) =>
            isAllowedCoinId(c.id)
          );
          setSnapshot({ ...parsed, coins: filteredCoins });
        } else if (!cancelled) {
          setSnapshot(buildEmergencyFallbackSnapshot());
        }

        if (!cancelled && historyRes && historyRes.ok) {
          const hist = (await historyRes.json()) as HistoryLogEntry[];
          if (Array.isArray(hist)) {
            setHistoryLog(hist);
          }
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

  const refreshLiveSpotPrices = useCallback(async () => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;
    setIsRefreshingLive(true);
    setLiveRefreshError(null);

    try {
      type SpotEntry = { usd: number; myr?: number; change24h?: number };
      let spotMap: Partial<Record<AllowedCoinId, SpotEntry>> = {};
      let resolvedSource: LivePriceSource = 'coingecko';

      // Primary: CoinGecko (returns both MYR and USD directly)
      try {
        const idsParam = ALLOWED_COIN_IDS.join(',');
        const url = `https://api.coingecko.com/api/v3/simple/price?ids=${idsParam}&vs_currencies=myr,usd&include_24hr_change=true`;
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!res.ok) {
          throw new Error(`CoinGecko returned HTTP ${res.status}`);
        }
        const data = await res.json();
        for (const id of ALLOWED_COIN_IDS) {
          const item = data?.[id];
          if (item && typeof item.usd === 'number' && item.usd > 0) {
            spotMap[id] = {
              usd: item.usd,
              myr: typeof item.myr === 'number' && item.myr > 0 ? item.myr : undefined,
              change24h:
                typeof item.usd_24h_change === 'number'
                  ? Number(item.usd_24h_change.toFixed(2))
                  : undefined,
            };
          }
        }
      } catch (cgErr) {
        // Fallback: Binance public 24hr spot ticker for the 7 allowlisted pairs
        const symbolsParam = encodeURIComponent(
          JSON.stringify(Object.keys(BINANCE_SYMBOL_TO_COIN_ID))
        );
        const binanceUrl = `https://api.binance.com/api/v3/ticker/24hr?symbols=${symbolsParam}`;
        const bRes = await fetch(binanceUrl, { headers: { Accept: 'application/json' } });
        if (!bRes.ok) {
          throw cgErr instanceof Error
            ? cgErr
            : new Error(`Live spot APIs unavailable (HTTP ${bRes.status})`);
        }
        const bData = (await bRes.json()) as Array<{
          symbol?: string;
          lastPrice?: string;
          priceChangePercent?: string;
        }>;
        resolvedSource = 'binance';
        for (const row of bData) {
          const coinId = row.symbol ? BINANCE_SYMBOL_TO_COIN_ID[row.symbol] : undefined;
          const usd = Number(row.lastPrice);
          const pct = Number(row.priceChangePercent);
          if (coinId && Number.isFinite(usd) && usd > 0) {
            spotMap[coinId] = {
              usd,
              change24h: Number.isFinite(pct) ? Number(pct.toFixed(2)) : undefined,
            };
          }
        }
      }

      if (Object.keys(spotMap).length === 0) {
        throw new Error('No live prices returned from spot feed.');
      }

      const nextDirections: Partial<Record<AllowedCoinId, PriceDirection>> = {};

      setSnapshot((prev) => {
        if (!prev) return prev;
        let nextUsdToMyr = prev.usdToMyr;
        const btcSpot = spotMap.bitcoin;
        if (btcSpot && btcSpot.myr && btcSpot.myr > 0 && btcSpot.usd > 0) {
          nextUsdToMyr = Number((btcSpot.myr / btcSpot.usd).toFixed(4));
        }

        const updatedCoins = prev.coins
          .filter((c) => isAllowedCoinId(c.id))
          .map((coin) => {
            const spot = spotMap[coin.id];
            if (!spot || typeof spot.usd !== 'number') return coin;

            const nextUsd = spot.usd;
            const nextMyr =
              typeof spot.myr === 'number' ? spot.myr : nextUsd * nextUsdToMyr;
            const next24h =
              typeof spot.change24h === 'number' ? spot.change24h : coin.change24h;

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

      setPriceDirections(nextDirections);
      setLivePriceSource(resolvedSource);
      setLastLiveSpotRefresh(new Date().toISOString());
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Live spot price refresh rate-limited; displaying daily cached snapshot.';
      setLiveRefreshError(msg);
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshingLive(false);
      setSecondsUntilNextRefresh(AUTO_REFRESH_INTERVAL_SECONDS);
    }
  }, []);

  // Trigger an initial live spot fetch once the static snapshot finishes loading
  useEffect(() => {
    if (!isLoadingInitial && snapshot && !hasTriggeredInitialLiveRef.current) {
      hasTriggeredInitialLiveRef.current = true;
      void refreshLiveSpotPrices();
    }
  }, [isLoadingInitial, snapshot, refreshLiveSpotPrices]);

  // 60-second automatic live price refresh loop (pauses cleanly when tab is hidden)
  useEffect(() => {
    if (!autoRefreshEnabled || isLoadingInitial) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSecondsUntilNextRefresh((prev) => {
        if (prev <= 1) {
          void refreshLiveSpotPrices();
          return AUTO_REFRESH_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [autoRefreshEnabled, isLoadingInitial, refreshLiveSpotPrices]);

  const value = useMemo<AppContextValue>(
    () => ({
      currency,
      setCurrency,
      theme,
      toggleTheme,
      activeTab,
      setActiveTab,
      selectedCoinId,
      selectCoinForDeepDive,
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
      zakatSyncedHoldingsMyr,
      sendPortfolioValueToZakat,
      clearZakatSync,
      isAboutOpen,
      setIsAboutOpen,
    }),
    [
      currency,
      setCurrency,
      theme,
      toggleTheme,
      activeTab,
      selectedCoinId,
      selectCoinForDeepDive,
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
      zakatSyncedHoldingsMyr,
      sendPortfolioValueToZakat,
      clearZakatSync,
      isAboutOpen,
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

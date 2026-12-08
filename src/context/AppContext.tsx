import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  AllowedCoinId,
  CoinAnalysis,
  CurrencyCode,
  DailyAnalysisSnapshot,
  HistoryLogEntry,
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
  refreshLiveSpotPrices: () => Promise<void>;
  isAboutOpen: boolean;
  setIsAboutOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LS_CURRENCY_KEY = 'hcc_currency';
const LS_THEME_KEY = 'hcc_theme';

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
      return saved === 'dark' || saved === 'light' ? saved : 'light';
    } catch {
      return 'light';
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
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);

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

  const selectCoinForDeepDive = useCallback((coinId: AllowedCoinId) => {
    if (!isAllowedCoinId(coinId)) return;
    setSelectedCoinId(coinId);
    setActiveTab('deep-dive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    setIsRefreshingLive(true);
    setLiveRefreshError(null);
    try {
      const idsParam = ALLOWED_COIN_IDS.join(',');
      const url = `https://api.coingecko.com/api/v3/simple/price?ids=${idsParam}&vs_currencies=myr,usd&include_24hr_change=true`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        throw new Error(`CoinGecko returned HTTP ${res.status}`);
      }
      const data = await res.json();

      setSnapshot((prev) => {
        if (!prev) return prev;
        let nextUsdToMyr = prev.usdToMyr;
        if (data?.bitcoin?.myr > 0 && data?.bitcoin?.usd > 0) {
          nextUsdToMyr = Number((data.bitcoin.myr / data.bitcoin.usd).toFixed(4));
        }

        const updatedCoins = prev.coins
          .filter((c) => isAllowedCoinId(c.id))
          .map((coin) => {
            const spot = data?.[coin.id];
            if (!spot || typeof spot.usd !== 'number') return coin;

            const nextUsd = spot.usd;
            const nextMyr =
              typeof spot.myr === 'number' ? spot.myr : nextUsd * nextUsdToMyr;
            const next24h =
              typeof spot.usd_24h_change === 'number'
                ? Number(spot.usd_24h_change.toFixed(2))
                : coin.change24h;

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

      setLastLiveSpotRefresh(new Date().toISOString());
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Live spot price refresh rate-limited; displaying daily cached snapshot.';
      setLiveRefreshError(msg);
    } finally {
      setIsRefreshingLive(false);
    }
  }, []);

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
      refreshLiveSpotPrices,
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
      refreshLiveSpotPrices,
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

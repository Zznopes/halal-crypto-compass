import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { SHARIAH_ALLOWLIST } from '../../config/shariahAllowlist';
import type {
  AllowedCoinId,
  AllowedSymbol,
  CurrencyCode,
  SwingPortionPct,
  SwingSimPortfolioState,
  SwingSimTradeEntry,
} from '../../types/market';
import {
  calculateSwingSimBenchmark,
  calculateSwingStressTest,
  convertCurrencyAmount,
  executePaperSwingTrade,
} from '../../utils/purchaseCalc';
import {
  formatDirectCurrency,
  formatKualaLumpurTimestamp,
  formatSignedPct,
} from '../../utils/formatters';

const LS_SWING_SIM_KEY = 'hcc_swing_sim_v1';
const PORTION_OPTIONS: SwingPortionPct[] = [25, 50, 100];
const FEE_PRESETS = [
  { label: '0% Maker', value: '0' },
  { label: '0.1%', value: '0.1' },
  { label: '0.2% Taker', value: '0.2' },
  { label: '0.5%', value: '0.5' },
];

interface SavedCoinSwingState {
  simPortfolio: SwingSimPortfolioState & {
    startingBtc?: number;
    currentBtc?: number;
  };
  simTrades: SwingSimTradeEntry[];
}

type SavedSwingMap = Partial<Record<AllowedCoinId, SavedCoinSwingState>>;

interface SwingSimulatorPanelProps {
  coinId: AllowedCoinId;
  coinSymbol: AllowedSymbol;
  coinName: string;
  coinDecimals: number;
  currency: CurrencyCode;
  usdToMyr: number;
  livePriceUsd: number;
  livePriceActive: number;
  portfolioCoins: number;
  portfolioCostActive: number;
}

function getDefaultStartingCoins(
  coinId: AllowedCoinId,
  portfolioCoins: number,
  livePriceUsd: number,
  decimals: number
): number {
  if (portfolioCoins > 0) {
    return Number(portfolioCoins.toFixed(decimals));
  }
  if (coinId === 'bitcoin') {
    return 0.001721;
  }
  if (livePriceUsd > 0) {
    return Number((100 / livePriceUsd).toFixed(decimals));
  }
  return 1;
}

function getDefaultScenarioUsd(coinId: AllowedCoinId, livePriceUsd: number) {
  if (coinId === 'bitcoin') {
    return {
      capitalUsd: 95.85,
      sellUsd: 48000,
      rebuyUsd: 43500,
      refUsd: 41000,
    };
  }
  const base = livePriceUsd > 0 ? livePriceUsd : 100;
  return {
    capitalUsd: 115,
    sellUsd: base * 1.05,
    rebuyUsd: base * 0.95,
    refUsd: base * 0.88,
  };
}

function formatInputPrice(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '';
  if (val >= 100) return String(Number(val.toFixed(2)));
  if (val >= 1) return String(Number(val.toFixed(4)));
  return String(Number(val.toFixed(6)));
}

function buildFreshCoinSimState(
  coinId: AllowedCoinId,
  startingCoins: number,
  feePercent = 0
): SavedCoinSwingState {
  const simPortfolio: SavedCoinSwingState['simPortfolio'] = {
    startingCoins,
    currentCoins: startingCoins,
    virtualCashUsd: 0,
    feePercent,
    cashPoolAvgNetSellPriceUsd: 0,
    wins: 0,
    completedCycles: 0,
    ...(coinId === 'bitcoin'
      ? { startingBtc: startingCoins, currentBtc: startingCoins }
      : {}),
  };
  return {
    simPortfolio,
    simTrades: [],
  };
}

function loadSavedSwingState(): SavedSwingMap {
  try {
    const raw = localStorage.getItem(LS_SWING_SIM_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    // Support direct single-BTC blueprint JSON shape if ever pasted into localStorage
    if ('simPortfolio' in parsed && parsed.simPortfolio && typeof parsed.simPortfolio === 'object') {
      const sp = parsed.simPortfolio as Record<string, unknown>;
      const startBtc = Number(sp.startingCoins ?? sp.startingBtc) || 0.001721;
      const currBtc =
        sp.currentCoins !== undefined || sp.currentBtc !== undefined
          ? Number(sp.currentCoins ?? sp.currentBtc) || 0
          : startBtc;
      return {
        bitcoin: {
          simPortfolio: {
            startingCoins: startBtc,
            currentCoins: currBtc,
            startingBtc: startBtc,
            currentBtc: currBtc,
            virtualCashUsd: Number(sp.virtualCashUsd) || 0,
            feePercent: Number(sp.feePercent) || 0,
            cashPoolAvgNetSellPriceUsd: Number(sp.cashPoolAvgNetSellPriceUsd) || 0,
            wins: Number(sp.wins) || 0,
            completedCycles: Number(sp.completedCycles) || 0,
          },
          simTrades: Array.isArray(parsed.simTrades)
            ? (parsed.simTrades as SwingSimTradeEntry[])
            : [],
        },
      };
    }

    const result: SavedSwingMap = {};
    for (const cfg of SHARIAH_ALLOWLIST) {
      const item = parsed[cfg.id] as SavedCoinSwingState | undefined;
      if (item && item.simPortfolio) {
        const startC =
          Number(item.simPortfolio.startingCoins ?? item.simPortfolio.startingBtc) || 0;
        const currC =
          Number(item.simPortfolio.currentCoins ?? item.simPortfolio.currentBtc) || 0;
        if (startC > 0) {
          result[cfg.id] = {
            simPortfolio: {
              startingCoins: startC,
              currentCoins: currC,
              virtualCashUsd: Math.max(0, Number(item.simPortfolio.virtualCashUsd) || 0),
              feePercent: Math.max(0, Number(item.simPortfolio.feePercent) || 0),
              cashPoolAvgNetSellPriceUsd: Math.max(
                0,
                Number(item.simPortfolio.cashPoolAvgNetSellPriceUsd) || 0
              ),
              wins: Math.max(0, Math.trunc(Number(item.simPortfolio.wins) || 0)),
              completedCycles: Math.max(
                0,
                Math.trunc(Number(item.simPortfolio.completedCycles) || 0)
              ),
              ...(cfg.id === 'bitcoin'
                ? { startingBtc: startC, currentBtc: currC }
                : {}),
            },
            simTrades: Array.isArray(item.simTrades) ? item.simTrades : [],
          };
        }
      }
    }
    return result;
  } catch {
    return {};
  }
}

export const SwingSimulatorPanel: React.FC<SwingSimulatorPanelProps> = ({
  coinId,
  coinSymbol,
  coinName,
  coinDecimals,
  currency,
  usdToMyr,
  livePriceUsd,
  livePriceActive,
  portfolioCoins,
  portfolioCostActive,
}) => {
  const secondaryCurrency: CurrencyCode = currency === 'MYR' ? 'USD' : 'MYR';

  // =========================================================================
  // CARD 1 STATE: Strategy Stress-Test Calculator (Static Math)
  // =========================================================================
  const buildCard1Defaults = (targetCoinId: AllowedCoinId, targetCurr: CurrencyCode) => {
    const startCoins = getDefaultStartingCoins(
      targetCoinId,
      portfolioCoins,
      livePriceUsd,
      coinDecimals
    );
    const scen = getDefaultScenarioUsd(targetCoinId, livePriceUsd);
    const defaultCap =
      portfolioCoins > 0 && portfolioCostActive > 0
        ? portfolioCostActive
        : convertCurrencyAmount(scen.capitalUsd, 'USD', targetCurr, usdToMyr);
    const sellInCurr = convertCurrencyAmount(scen.sellUsd, 'USD', targetCurr, usdToMyr);
    const rebuyInCurr = convertCurrencyAmount(scen.rebuyUsd, 'USD', targetCurr, usdToMyr);
    const refInCurr = convertCurrencyAmount(scen.refUsd, 'USD', targetCurr, usdToMyr);

    return {
      coinsStr: String(startCoins),
      capStr: String(Number(defaultCap.toFixed(2))),
      sellStr: formatInputPrice(sellInCurr),
      rebuyStr: formatInputPrice(rebuyInCurr),
      refStr: formatInputPrice(refInCurr),
    };
  };

  const initialDefaults = buildCard1Defaults(coinId, currency);

  const [stressCoinsInput, setStressCoinsInput] = useState<string>(
    initialDefaults.coinsStr
  );
  const [stressCapitalInput, setStressCapitalInput] = useState<string>(
    initialDefaults.capStr
  );
  const [sellPriceInput, setSellPriceInput] = useState<string>(initialDefaults.sellStr);
  const [rebuyPriceInput, setRebuyPriceInput] = useState<string>(
    initialDefaults.rebuyStr
  );
  const [referencePriceInput, setReferencePriceInput] = useState<string>(
    initialDefaults.refStr
  );
  const [portionPct, setPortionPct] = useState<SwingPortionPct>(50);
  const [targetScalpPctInput, setTargetScalpPctInput] = useState<string>('3');
  const [stressFeePctInput, setStressFeePctInput] = useState<string>('0');

  // Reset Card 1 defaults when switching to a different SAC coin
  const prevCoinIdRef = useRef<AllowedCoinId>(coinId);
  useEffect(() => {
    if (prevCoinIdRef.current !== coinId) {
      prevCoinIdRef.current = coinId;
      const next = buildCard1Defaults(coinId, currency);
      setStressCoinsInput(next.coinsStr);
      setStressCapitalInput(next.capStr);
      setSellPriceInput(next.sellStr);
      setRebuyPriceInput(next.rebuyStr);
      setReferencePriceInput(next.refStr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coinId]);

  // Convert monetary inputs smoothly when toggling global MYR <-> USD
  const prevCurrencyRef = useRef<CurrencyCode>(currency);
  const [priceMode, setPriceMode] = useState<'live' | 'custom'>('live');
  const [customExecPriceInput, setCustomExecPriceInput] = useState<string>(
    livePriceActive > 0 ? formatInputPrice(livePriceActive) : ''
  );

  useEffect(() => {
    const prevCurr = prevCurrencyRef.current;
    if (prevCurr === currency) return;
    prevCurrencyRef.current = currency;

    const convertField = (raw: string, round2 = false) => {
      const num = Number(raw);
      if (!Number.isFinite(num) || num <= 0) return raw;
      const converted = convertCurrencyAmount(num, prevCurr, currency, usdToMyr);
      return round2
        ? String(Number(converted.toFixed(2)))
        : formatInputPrice(converted);
    };

    setStressCapitalInput((prev) => convertField(prev, true));
    setSellPriceInput((prev) => convertField(prev));
    setRebuyPriceInput((prev) => convertField(prev));
    setReferencePriceInput((prev) => convertField(prev));
    setCustomExecPriceInput((prev) => convertField(prev));
  }, [currency, usdToMyr]);

  const handleSyncFromPortfolio = () => {
    const nextCoins = getDefaultStartingCoins(
      coinId,
      portfolioCoins,
      livePriceUsd,
      coinDecimals
    );
    setStressCoinsInput(String(nextCoins));
    if (portfolioCoins > 0 && portfolioCostActive > 0) {
      setStressCapitalInput(String(Number(portfolioCostActive.toFixed(2))));
    }
  };

  const stressResult = useMemo(
    () =>
      calculateSwingStressTest({
        currentCoins: Number(stressCoinsInput) || 0,
        investedCapital: Number(stressCapitalInput) || 0,
        sellPrice: Number(sellPriceInput) || 0,
        rebuyPrice: Number(rebuyPriceInput) || 0,
        portionPct,
        targetScalpPct: Number(targetScalpPctInput) || 0,
        feePct: Number(stressFeePctInput) || 0,
        referencePrice: Number(referencePriceInput) || 0,
      }),
    [
      stressCoinsInput,
      stressCapitalInput,
      sellPriceInput,
      rebuyPriceInput,
      portionPct,
      targetScalpPctInput,
      stressFeePctInput,
      referencePriceInput,
    ]
  );

  // =========================================================================
  // CARD 2 STATE: Paper-Trade Swing Simulator (localStorage Interactive Tracker)
  // =========================================================================
  const [savedSwingMap, setSavedSwingMap] = useState<SavedSwingMap>(() =>
    loadSavedSwingState()
  );

  const defaultStartForCoin = getDefaultStartingCoins(
    coinId,
    portfolioCoins,
    livePriceUsd,
    coinDecimals
  );

  const activeSimState: SavedCoinSwingState = useMemo(() => {
    const existing = savedSwingMap[coinId];
    if (existing && existing.simPortfolio.startingCoins > 0) {
      return existing;
    }
    return buildFreshCoinSimState(coinId, defaultStartForCoin, 0);
  }, [savedSwingMap, coinId, defaultStartForCoin]);

  const [simFeeInput, setSimFeeInput] = useState<string>(
    String(activeSimState.simPortfolio.feePercent ?? 0)
  );

  useEffect(() => {
    setSimFeeInput(String(activeSimState.simPortfolio.feePercent ?? 0));
  }, [coinId, activeSimState.simPortfolio.feePercent]);

  useEffect(() => {
    if (priceMode === 'live' && livePriceActive > 0) {
      setCustomExecPriceInput(formatInputPrice(livePriceActive));
    }
  }, [priceMode, livePriceActive, coinId]);

  // Persist to localStorage whenever savedSwingMap updates
  useEffect(() => {
    try {
      if (Object.keys(savedSwingMap).length > 0) {
        localStorage.setItem(LS_SWING_SIM_KEY, JSON.stringify(savedSwingMap));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [savedSwingMap]);

  const activeExecPriceInCurrency =
    priceMode === 'live'
      ? livePriceActive
      : Math.max(0, Number(customExecPriceInput) || 0);

  const activeExecPriceUsd =
    priceMode === 'live'
      ? livePriceUsd
      : convertCurrencyAmount(activeExecPriceInCurrency, currency, 'USD', usdToMyr);

  const handlePaperTrade = (type: 'SELL' | 'BUY', tradePortion: SwingPortionPct) => {
    const feePct = Math.max(0, Math.min(20, Number(simFeeInput) || 0));
    const tradeNumber = activeSimState.simTrades.length + 1;
    const tradeId = `sim_${String(tradeNumber).padStart(3, '0')}`;

    const outcome = executePaperSwingTrade({
      portfolio: activeSimState.simPortfolio,
      type,
      portionPct: tradePortion,
      priceUsd: activeExecPriceUsd,
      feePercent: feePct,
      id: tradeId,
      timestamp: new Date().toISOString(),
    });

    if (!outcome) return;

    const updatedPortfolio: SavedCoinSwingState['simPortfolio'] = {
      ...outcome.portfolio,
      ...(coinId === 'bitcoin'
        ? {
            startingBtc: outcome.portfolio.startingCoins,
            currentBtc: outcome.portfolio.currentCoins,
          }
        : {}),
    };

    setSavedSwingMap((prev) => ({
      ...prev,
      [coinId]: {
        simPortfolio: updatedPortfolio,
        simTrades: [outcome.trade, ...activeSimState.simTrades].slice(0, 50),
      },
    }));
  };

  const handleResetSimulator = () => {
    const feePct = Math.max(0, Math.min(20, Number(simFeeInput) || 0));
    const fresh = buildFreshCoinSimState(coinId, defaultStartForCoin, feePct);
    setSavedSwingMap((prev) => {
      const next = { ...prev, [coinId]: fresh };
      try {
        localStorage.setItem(LS_SWING_SIM_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const benchmark = useMemo(
    () =>
      calculateSwingSimBenchmark({
        portfolio: activeSimState.simPortfolio,
        livePriceUsd,
        targetCurrency: currency,
        usdToMyr,
      }),
    [activeSimState.simPortfolio, livePriceUsd, currency, usdToMyr]
  );

  const canPaperSell =
    activeSimState.simPortfolio.currentCoins > 1e-12 && activeExecPriceUsd > 0;
  const canPaperBuy =
    activeSimState.simPortfolio.virtualCashUsd > 1e-8 && activeExecPriceUsd > 0;

  const edgePositive = benchmark.edgeVsHodl > 0.005;
  const edgeNegative = benchmark.edgeVsHodl < -0.005;

  return (
    <div className="space-y-6">
      {/* Shariah Spot-Only Educational Header Strip */}
      <div className="nv-recessed border-l-[3px] border-l-[#76B900] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0" />
          <p className="text-xs text-slate-700 dark:text-[#D4D4D4]">
            <strong className="text-slate-900 dark:text-[#F2F2F2]">
              Spot Swing Lab ({coinName} • {coinSymbol}):
            </strong>{' '}
            100% Spot-Only math & virtual paper tracker (zero leverage, zero margin, zero
            short-selling) benchmarked honestly against patient HODL ownership.
          </p>
        </div>
        <span className="px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40">
          SPOT ONLY • ZERO RIBA
        </span>
      </div>

      {/* =================================================================== */}
      {/* CARD 1: STRATEGY STRESS-TEST CALCULATOR (STATIC MATH)               */}
      {/* =================================================================== */}
      <section className="nv-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#303030]">
          <div>
            <div className="inline-flex items-center gap-1.5 nv-kicker mb-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Card 1 • Strategy Stress-Test Calculator
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-[#F2F2F2]">
              Test Spot Swing Parameters Before Committing Real {coinSymbol}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#8E8E8E] mt-0.5">
              Evaluate 1 sell-to-rebuy cycle, consecutive scalp swings needed for capital
              recovery, and +10% missed-breakout risk
            </p>
          </div>

          <button
            type="button"
            onClick={handleSyncFromPortfolio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs nv-btn-secondary hover:border-[#76B900]"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#4D7C0F] dark:text-[#76B900]" />
            {portfolioCoins > 0
              ? `Sync Logged ${coinSymbol} (${portfolioCoins.toFixed(coinDecimals)})`
              : `Load Default ${coinSymbol} Sample`}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Parameter Inputs */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="swing-current-coins"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1"
                >
                  Current {coinSymbol} Balance
                </label>
                <input
                  id="swing-current-coins"
                  type="number"
                  min="0"
                  step="any"
                  value={stressCoinsInput}
                  onChange={(e) => setStressCoinsInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold tabular-nums nv-input"
                />
              </div>

              <div>
                <label
                  htmlFor="swing-invested-capital"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1"
                >
                  Invested Capital ({currency === 'MYR' ? 'RM' : '$'})
                </label>
                <input
                  id="swing-invested-capital"
                  type="number"
                  min="0"
                  step="any"
                  value={stressCapitalInput}
                  onChange={(e) => setStressCapitalInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold tabular-nums nv-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="swing-sell-price"
                    className="text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]"
                  >
                    Target Sell ({currency === 'MYR' ? 'RM' : '$'})
                  </label>
                  {livePriceActive > 0 && (
                    <button
                      type="button"
                      onClick={() => setSellPriceInput(formatInputPrice(livePriceActive))}
                      className="text-[10px] font-semibold text-[#4D7C0F] dark:text-[#8CE000] hover:underline"
                    >
                      Use Live
                    </button>
                  )}
                </div>
                <input
                  id="swing-sell-price"
                  type="number"
                  min="0"
                  step="any"
                  value={sellPriceInput}
                  onChange={(e) => setSellPriceInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold tabular-nums nv-input"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="swing-rebuy-price"
                    className="text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]"
                  >
                    Target Rebuy ({currency === 'MYR' ? 'RM' : '$'})
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const s = Number(sellPriceInput) || livePriceActive;
                      if (s > 0) setRebuyPriceInput(formatInputPrice(s * 0.92));
                    }}
                    className="text-[10px] font-semibold text-[#4D7C0F] dark:text-[#8CE000] hover:underline"
                  >
                    -8% Pullback
                  </button>
                </div>
                <input
                  id="swing-rebuy-price"
                  type="number"
                  min="0"
                  step="any"
                  value={rebuyPriceInput}
                  onChange={(e) => setRebuyPriceInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold tabular-nums nv-input"
                />
              </div>
            </div>

            {/* Portion Size Selector (25% / 50% / 100%) */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1.5">
                Swing Portion Size
              </span>
              <div
                role="group"
                aria-label="Swing portion size"
                className="grid grid-cols-3 gap-2"
              >
                {PORTION_OPTIONS.map((pct) => {
                  const active = portionPct === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setPortionPct(pct)}
                      className={`py-2 rounded-sm text-xs font-mono border transition-colors ${
                        active
                          ? 'bg-[#76B900] text-[#0B0B0B] border-[#76B900] font-bold'
                          : 'nv-recessed text-slate-700 dark:text-[#D4D4D4] font-semibold hover:border-[#76B900]'
                      }`}
                    >
                      {pct}% Stack
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Scalp %, Exchange Fee %, and Reference Recovery Price */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="swing-target-scalp"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1"
                >
                  Target Scalp %
                </label>
                <input
                  id="swing-target-scalp"
                  type="number"
                  min="0.1"
                  max="100"
                  step="0.5"
                  value={targetScalpPctInput}
                  onChange={(e) => setTargetScalpPctInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono font-bold tabular-nums nv-input"
                />
              </div>

              <div>
                <label
                  htmlFor="swing-fee-pct"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1"
                >
                  Exchange Fee %
                </label>
                <input
                  id="swing-fee-pct"
                  type="number"
                  min="0"
                  max="10"
                  step="0.05"
                  value={stressFeePctInput}
                  onChange={(e) => setStressFeePctInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono font-bold tabular-nums nv-input"
                />
              </div>

              <div>
                <label
                  htmlFor="swing-ref-price"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1"
                  title="BTC/Coin benchmark price used to calculate how many consecutive scalp wins are needed to reach your original invested capital"
                >
                  Recovery @ ({currency === 'MYR' ? 'RM' : '$'})
                </label>
                <input
                  id="swing-ref-price"
                  type="number"
                  min="0"
                  step="any"
                  value={referencePriceInput}
                  onChange={(e) => setReferencePriceInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono font-bold tabular-nums nv-input"
                />
              </div>
            </div>

            {/* Quick Fee Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 dark:text-[#8E8E8E] mr-1">
                Fee Presets:
              </span>
              {FEE_PRESETS.map((fp) => (
                <button
                  key={fp.label}
                  type="button"
                  onClick={() => setStressFeePctInput(fp.value)}
                  className={`px-2 py-1 rounded-sm text-[11px] font-mono border transition-colors ${
                    stressFeePctInput === fp.value
                      ? 'border-[#76B900] bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] font-bold'
                      : 'nv-recessed text-slate-600 dark:text-[#B5B5B5] hover:border-[#76B900]/60'
                  }`}
                >
                  {fp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: 4 Stress-Test Outputs + Missed Breakout Warning */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 font-mono tabular-nums">
              {/* Output 1: Locked-in Cash & P&L After First Sell */}
              <div className="nv-recessed p-4">
                <div className="text-[11px] font-sans font-semibold text-slate-500 dark:text-[#9A9A9A] mb-1">
                  1. First Sell Proceeds & Locked-In P&L ({portionPct}%)
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-[#F2F2F2]">
                  {formatDirectCurrency(stressResult.cashFromSell, currency)} Cash
                </div>
                <div
                  className={`text-xs font-bold mt-1 ${
                    stressResult.lockedInPnl >= 0
                      ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {stressResult.lockedInPnl >= 0 ? '+' : ''}
                  {formatDirectCurrency(stressResult.lockedInPnl, currency)} (
                  {formatSignedPct(stressResult.lockedInPnlPct, 1)}) vs portion cost
                </div>
              </div>

              {/* Output 2: New Total Coin Quantity After Rebuy */}
              <div
                className={`rounded p-4 border ${
                  stressResult.coinDelta > 0
                    ? 'bg-[#76B900]/10 border-[#76B900]/60'
                    : 'nv-recessed'
                }`}
              >
                <div className="text-[11px] font-sans font-bold text-[#4D7C0F] dark:text-[#8CE000] mb-1">
                  2. New Total {coinSymbol} After Rebuy
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-[#F2F2F2]">
                  {stressResult.newTotalCoins.toFixed(coinDecimals)} {coinSymbol}
                </div>
                <div
                  className={`text-xs font-bold mt-1 ${
                    stressResult.coinDelta >= 0
                      ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                      : 'text-rose-600 dark:text-[#FF5555]'
                  }`}
                >
                  {stressResult.coinDelta >= 0 ? '+' : ''}
                  {stressResult.coinDelta.toFixed(coinDecimals)} {coinSymbol} (
                  {formatSignedPct(stressResult.effectiveGainPct, 2)} stack growth)
                </div>
              </div>

              {/* Output 3: Consecutive +X% Winning Swings Needed */}
              <div className="nv-recessed p-4 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-sans font-semibold text-slate-500 dark:text-[#9A9A9A]">
                    3. Consecutive +{Number(targetScalpPctInput) || 0}% Winning Swings to
                    Recover {formatDirectCurrency(Number(stressCapitalInput) || 0, currency)}{' '}
                    @ {formatDirectCurrency(Number(referencePriceInput) || 0, currency)}
                  </span>
                  <Target className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
                </div>

                {stressResult.alreadyAtCapitalTarget ? (
                  <div className="text-base font-extrabold text-[#4D7C0F] dark:text-[#8CE000]">
                    0 Swings Needed — Holding value (
                    {formatDirectCurrency(stressResult.valueAtReferenceNow, currency)})
                    already meets invested capital!
                  </div>
                ) : stressResult.feeExceedsScalp ? (
                  <div className="text-sm font-bold text-rose-600 dark:text-[#FF5555]">
                    Impossible — Round-trip fees ({Number(stressFeePctInput) || 0}% × 2)
                    consume the +{Number(targetScalpPctInput) || 0}% scalp edge.
                  </div>
                ) : (
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-xl font-extrabold text-slate-900 dark:text-[#F2F2F2]">
                      {stressResult.consecutiveSwingsNeeded ?? '—'} Consecutive Wins{' '}
                      <span className="text-xs font-sans font-normal text-slate-500 dark:text-[#9A9A9A]">
                        (with 0 losses • +{stressResult.netGrowthPerScalpSwingPct.toFixed(2)}%
                        net stack/swing)
                      </span>
                    </div>
                    {stressResult.newBreakEvenPrice > 0 && (
                      <div className="text-xs text-[#4D7C0F] dark:text-[#8CE000]">
                        1 Cycle Break-Even:{' '}
                        {formatDirectCurrency(stressResult.oldBreakEvenPrice, currency)} →{' '}
                        <strong>
                          {formatDirectCurrency(stressResult.newBreakEvenPrice, currency)}
                        </strong>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Output 4: "Missed Breakout" Warning (+10% Jump While in Cash) */}
            <div className="rounded-sm bg-amber-500/10 border border-amber-500/40 border-l-[3px] border-l-amber-500 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-slate-800 dark:text-[#E5E5E5] space-y-1">
                <div className="font-bold text-amber-800 dark:text-amber-300">
                  “Missed Breakout” Warning (+10% Rally While Sitting in Cash)
                </div>
                <p className="tabular-nums">
                  If you sell {portionPct}% at{' '}
                  <strong className="font-mono">
                    {formatDirectCurrency(Number(sellPriceInput) || 0, currency)}
                  </strong>{' '}
                  and {coinSymbol} rallies <strong>+10%</strong> to{' '}
                  <strong className="font-mono">
                    {formatDirectCurrency(stressResult.breakoutPrice10Pct, currency)}
                  </strong>{' '}
                  instead of dropping, sitting in cash trails simple HODL by{' '}
                  <strong className="font-mono text-rose-600 dark:text-[#FF6B6B]">
                    -{formatDirectCurrency(stressResult.missedBreakoutLoss, currency)}
                  </strong>{' '}
                  (and panic-rebuying at that breakout permanently costs{' '}
                  <strong className="font-mono text-rose-600 dark:text-[#FF6B6B]">
                    -{stressResult.coinsLostIfFomoRebuy.toFixed(coinDecimals)} {coinSymbol}
                  </strong>
                  ).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* CARD 2: PAPER-TRADE SWING SIMULATOR (LOCALSTORAGE INTERACTIVE)      */}
      {/* =================================================================== */}
      <section className="nv-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#303030]">
          <div>
            <div className="inline-flex items-center gap-1.5 nv-kicker mb-1">
              <Activity className="w-3.5 h-3.5" />
              Card 2 • Paper-Trade Swing Simulator (Saved in Browser)
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-[#F2F2F2]">
              Practice Live {coinSymbol} Timing With Virtual Funds vs. Just Holding (HODL)
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#8E8E8E] mt-0.5">
              Initialized with{' '}
              <strong className="font-mono text-slate-700 dark:text-[#D4D4D4]">
                {activeSimState.simPortfolio.startingCoins.toFixed(coinDecimals)}{' '}
                {coinSymbol}
              </strong>{' '}
              and <strong className="font-mono">{formatDirectCurrency(0, currency)}</strong>{' '}
              virtual cash
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetSimulator}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs nv-btn-secondary hover:border-rose-500/60 hover:text-rose-600 dark:hover:text-[#FF6B6B]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Simulator
          </button>
        </div>

        {/* CRUCIAL BENCHMARK COMPARISON BANNER: Swing Sim vs. HODL + Win Rate */}
        <div
          className={`rounded p-4 border-l-[3px] border ${
            edgePositive
              ? 'bg-[#76B900]/10 border-[#76B900]/50 border-l-[#76B900]'
              : edgeNegative
              ? 'bg-rose-500/10 border-rose-500/40 border-l-rose-500'
              : 'nv-recessed border-l-[#76B900]'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
            {/* 1. Your Swing Sim Value */}
            <div>
              <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500 dark:text-[#9A9A9A]">
                Your Swing Sim Value
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-[#F2F2F2] mt-0.5">
                {formatDirectCurrency(benchmark.simTotalValue, currency)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-[#C5C5C5] mt-0.5">
                {activeSimState.simPortfolio.currentCoins.toFixed(coinDecimals)} {coinSymbol}{' '}
                + {formatDirectCurrency(benchmark.virtualCashInCurrency, currency)} cash
              </div>
            </div>

            {/* 2. Just Holding (HODL) Value */}
            <div>
              <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500 dark:text-[#9A9A9A]">
                Just Holding (HODL) Value
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-[#F2F2F2] mt-0.5">
                {formatDirectCurrency(benchmark.hodlTotalValue, currency)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-[#C5C5C5] mt-0.5">
                Holding {activeSimState.simPortfolio.startingCoins.toFixed(coinDecimals)}{' '}
                {coinSymbol} @ live spot
              </div>
            </div>

            {/* 3. Live Edge vs. HODL */}
            <div>
              <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500 dark:text-[#9A9A9A]">
                Swing Edge vs. HODL
              </div>
              <div
                className={`text-xl font-extrabold mt-0.5 flex items-center gap-1 ${
                  edgePositive
                    ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                    : edgeNegative
                    ? 'text-rose-600 dark:text-[#FF5555]'
                    : 'text-slate-800 dark:text-[#E5E5E5]'
                }`}
              >
                {edgePositive && <TrendingUp className="w-4 h-4 shrink-0" />}
                {edgeNegative && <TrendingDown className="w-4 h-4 shrink-0" />}
                <span>
                  {benchmark.edgeVsHodl >= 0 ? '+' : ''}
                  {formatDirectCurrency(benchmark.edgeVsHodl, currency)}
                </span>
              </div>
              <div
                className={`text-[11px] font-bold mt-0.5 ${
                  edgePositive
                    ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                    : edgeNegative
                    ? 'text-rose-600 dark:text-[#FF5555]'
                    : 'text-slate-500 dark:text-[#8E8E8E]'
                }`}
              >
                {edgePositive
                  ? `Beating HODL (${formatSignedPct(benchmark.edgeVsHodlPct, 2)})`
                  : edgeNegative
                  ? `Trailing HODL (${formatSignedPct(benchmark.edgeVsHodlPct, 2)})`
                  : 'Tied with HODL (0.00%)'}
              </div>
            </div>

            {/* 4. Completed Cycle Win Rate */}
            <div>
              <div className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500 dark:text-[#9A9A9A]">
                Cycle Win Rate
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-[#F2F2F2] mt-0.5">
                {activeSimState.simPortfolio.wins} /{' '}
                {activeSimState.simPortfolio.completedCycles}{' '}
                <span className="text-sm text-[#4D7C0F] dark:text-[#8CE000]">
                  {benchmark.winRatePct !== null
                    ? `(${benchmark.winRatePct.toFixed(0)}%)`
                    : '(—)'}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-[#C5C5C5] mt-0.5">
                Wins / Completed Sell → Buy Cycles
              </div>
            </div>
          </div>
        </div>

        {/* Execution Price Mode & Sim Fee Controls */}
        <div className="nv-recessed p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]">
              Execution Price:
            </span>
            <div
              role="group"
              aria-label="Paper execution price mode"
              className="inline-flex rounded-sm bg-slate-200/80 dark:bg-[#111111] p-0.5 border border-slate-300 dark:border-[#333333]"
            >
              <button
                type="button"
                onClick={() => setPriceMode('live')}
                className={`px-2.5 py-1 rounded-sm text-xs transition-colors ${
                  priceMode === 'live'
                    ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                    : 'text-slate-600 dark:text-[#A3A3A3] font-semibold'
                }`}
              >
                Live Spot ({formatDirectCurrency(livePriceActive, currency)})
              </button>
              <button
                type="button"
                onClick={() => setPriceMode('custom')}
                className={`px-2.5 py-1 rounded-sm text-xs transition-colors ${
                  priceMode === 'custom'
                    ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                    : 'text-slate-600 dark:text-[#A3A3A3] font-semibold'
                }`}
              >
                Custom Limit Price
              </button>
            </div>

            {priceMode === 'custom' && (
              <div className="relative w-40">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400">
                  {currency === 'MYR' ? 'RM' : '$'}
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label="Custom simulated execution price"
                  value={customExecPriceInput}
                  onChange={(e) => setCustomExecPriceInput(e.target.value)}
                  className="w-full pl-9 pr-2.5 py-1 text-xs font-mono font-bold tabular-nums nv-input"
                />
              </div>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-[#D4D4D4]">
            <span className="font-semibold">Sim Fee %:</span>
            <input
              type="number"
              min="0"
              max="10"
              step="0.05"
              value={simFeeInput}
              onChange={(e) => setSimFeeInput(e.target.value)}
              className="w-16 px-2 py-1 text-xs font-mono font-bold tabular-nums nv-input"
            />
          </label>
        </div>

        {/* Two Action Consoles: Simulate Sell vs. Simulate Buy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Simulate Sell Console */}
          <div className="nv-recessed p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#F2F2F2] flex items-center gap-1.5">
                  <ArrowUpRight className="w-4 h-4 text-amber-500" />
                  Simulate Spot Sell ({coinSymbol} → Cash)
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E8E] tabular-nums">
                  Available: {activeSimState.simPortfolio.currentCoins.toFixed(coinDecimals)}{' '}
                  {coinSymbol}
                </p>
              </div>
              {activeSimState.simPortfolio.cashPoolAvgNetSellPriceUsd > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 tabular-nums">
                  Avg Exit:{' '}
                  {formatDirectCurrency(
                    convertCurrencyAmount(
                      activeSimState.simPortfolio.cashPoolAvgNetSellPriceUsd,
                      'USD',
                      currency,
                      usdToMyr
                    ),
                    currency
                  )}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {PORTION_OPTIONS.map((pct) => (
                <button
                  key={`sell-${pct}`}
                  type="button"
                  disabled={!canPaperSell}
                  onClick={() => handlePaperTrade('SELL', pct)}
                  className="py-2.5 px-2 rounded-sm text-xs font-mono font-bold bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-[#0B0B0B] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Sell {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Simulate Buy Console */}
          <div className="nv-recessed p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-[#F2F2F2] flex items-center gap-1.5">
                  <ArrowDownRight className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
                  Simulate Spot Rebuy (Cash → {coinSymbol})
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E8E] tabular-nums">
                  Virtual Cash:{' '}
                  {formatDirectCurrency(benchmark.virtualCashInCurrency, currency)} (
                  {formatDirectCurrency(
                    convertCurrencyAmount(
                      benchmark.virtualCashInCurrency,
                      currency,
                      secondaryCurrency,
                      usdToMyr
                    ),
                    secondaryCurrency
                  )}
                  )
                </p>
              </div>
              {canPaperBuy &&
                activeSimState.simPortfolio.cashPoolAvgNetSellPriceUsd > 0 && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm tabular-nums ${
                      activeExecPriceUsd <
                      activeSimState.simPortfolio.cashPoolAvgNetSellPriceUsd
                        ? 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40'
                        : 'bg-rose-500/15 text-rose-600 dark:text-[#FF6B6B] border border-rose-500/40'
                    }`}
                  >
                    {activeExecPriceUsd <
                    activeSimState.simPortfolio.cashPoolAvgNetSellPriceUsd
                      ? 'Below Exit (Win Zone)'
                      : 'Above Exit (Loss Zone)'}
                  </span>
                )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {PORTION_OPTIONS.map((pct) => (
                <button
                  key={`buy-${pct}`}
                  type="button"
                  disabled={!canPaperBuy}
                  onClick={() => handlePaperTrade('BUY', pct)}
                  className="py-2.5 px-2 text-xs font-mono nv-btn-primary disabled:cursor-not-allowed"
                >
                  Buy {pct}%
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Simulated Trade History Log */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-[#F2F2F2]">
              Paper-Trade Execution Log ({activeSimState.simTrades.length})
            </h3>
            <span className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E8E]">
              Displayed in {currency}
            </span>
          </div>

          {activeSimState.simTrades.length === 0 ? (
            <div className="nv-recessed border-dashed p-6 text-center text-xs text-slate-500 dark:text-[#8E8E8E]">
              No simulated swings logged yet. Click <strong>Sell 25% / 50% / 100%</strong>{' '}
              above to lock virtual cash, then practice rebuying at a lower price to test if
              your timing beats HODL.
            </div>
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-left text-xs border-collapse font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#333333] text-slate-500 dark:text-[#9A9A9A]">
                    <th className="py-2 pr-3 font-semibold">Time (MYT)</th>
                    <th className="py-2 px-2.5 font-semibold">Action</th>
                    <th className="py-2 px-2.5 font-semibold">Exec Rate</th>
                    <th className="py-2 px-2.5 font-semibold">{coinSymbol} Qty</th>
                    <th className="py-2 px-2.5 font-semibold">Cash Value</th>
                    <th className="py-2 pl-2.5 font-semibold text-right">Cycle Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#2E2E2E]">
                  {activeSimState.simTrades.map((tr) => {
                    const rateInCurr = convertCurrencyAmount(
                      tr.priceUsd,
                      'USD',
                      currency,
                      usdToMyr
                    );
                    const valInCurr = convertCurrencyAmount(
                      tr.usdValue,
                      'USD',
                      currency,
                      usdToMyr
                    );
                    return (
                      <tr key={tr.id}>
                        <td className="py-2.5 pr-3 text-[11px] text-slate-500 dark:text-[#9A9A9A] whitespace-nowrap">
                          {formatKualaLumpurTimestamp(tr.timestamp)}
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-bold ${
                              tr.type === 'SELL'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                                : 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40'
                            }`}
                          >
                            {tr.type} {tr.portion}
                          </span>
                        </td>
                        <td className="py-2.5 px-2.5 font-semibold text-slate-800 dark:text-[#E5E5E5] whitespace-nowrap">
                          {formatDirectCurrency(rateInCurr, currency)}
                        </td>
                        <td className="py-2.5 px-2.5 font-bold text-slate-900 dark:text-[#F2F2F2] whitespace-nowrap">
                          {tr.type === 'SELL' ? '-' : '+'}
                          {tr.coinAmount.toFixed(coinDecimals)} {coinSymbol}
                        </td>
                        <td className="py-2.5 px-2.5 text-slate-700 dark:text-[#C5C5C5] whitespace-nowrap">
                          {formatDirectCurrency(valInCurr, currency)}
                        </td>
                        <td className="py-2.5 pl-2.5 text-right whitespace-nowrap">
                          {tr.cycleOutcome ? (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-bold ${
                                tr.cycleOutcome === 'WIN'
                                  ? 'bg-[#76B900] text-[#0B0B0B]'
                                  : 'bg-rose-500/15 text-rose-600 dark:text-[#FF5555] border border-rose-500/40'
                              }`}
                            >
                              {tr.cycleOutcome === 'WIN' && (
                                <CheckCircle2 className="w-3 h-3" />
                              )}
                              {tr.cycleOutcome}{' '}
                              {tr.cycleCoinDelta !== undefined && (
                                <span>
                                  ({tr.cycleCoinDelta >= 0 ? '+' : ''}
                                  {tr.cycleCoinDelta.toFixed(coinDecimals)} {coinSymbol})
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400 dark:text-[#737373]">
                              Cash Locked
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

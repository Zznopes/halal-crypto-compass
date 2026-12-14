import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  CheckCircle2,
  Coins,
  PieChart as PieChartIcon,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { SHARIAH_ALLOWLIST } from '../../config/shariahAllowlist';
import type { AllowedCoinId, CurrencyCode, PurchaseEntry } from '../../types/market';
import {
  calculatePurchaseSummary,
  calculateTargetProfitRate,
  calculateUnifiedPortfolioSummary,
  convertCurrencyAmount,
  resolvePurchaseTriplet,
} from '../../utils/purchaseCalc';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';
import { UnifiedPortfolioPanel } from './UnifiedPortfolioPanel';
import { WhatIfNextBuyCard } from './WhatIfNextBuyCard';
import { SwingSimulatorPanel } from './SwingSimulatorPanel';

const LS_PURCHASES_KEY = 'hcc_spot_purchases_v1';
const LS_SELL_FEE_KEY = 'hcc_spot_sell_fee_pct';

type TripletField = 'totalSpent' | 'unitRate' | 'amount';

function loadSavedPurchases(): Record<AllowedCoinId, PurchaseEntry[]> {
  const empty: Record<AllowedCoinId, PurchaseEntry[]> = {
    bitcoin: [],
    ethereum: [],
    solana: [],
    ripple: [],
    cardano: [],
    chainlink: [],
    litecoin: [],
  };
  try {
    const raw = localStorage.getItem(LS_PURCHASES_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Record<AllowedCoinId, PurchaseEntry[]>>;
    for (const cfg of SHARIAH_ALLOWLIST) {
      if (Array.isArray(parsed[cfg.id])) {
        empty[cfg.id] = parsed[cfg.id]!;
      }
    }
    return empty;
  } catch {
    return empty;
  }
}

function formatSmartNumber(value: number, maxDecimals: number): string {
  if (!Number.isFinite(value) || value <= 0) return '';
  return Number(value.toFixed(maxDecimals)).toString();
}

export const BuyCalculatorTab: React.FC = () => {
  const {
    snapshot,
    currency,
    secondsUntilNextRefresh,
    autoRefreshEnabled,
    isRefreshingLive,
    refreshLiveSpotPrices,
  } = useAppContext();

  const [viewMode, setViewMode] = useState<'coin' | 'portfolio' | 'swing-sim'>('coin');
  const [selectedCoinId, setSelectedCoinId] = useState<AllowedCoinId>('bitcoin');
  const [purchasesByCoin, setPurchasesByCoin] = useState<
    Record<AllowedCoinId, PurchaseEntry[]>
  >(() => loadSavedPurchases());

  // Form inputs for adding a purchase
  const [entryCurrency, setEntryCurrency] = useState<CurrencyCode>(currency);
  const [totalSpentInput, setTotalSpentInput] = useState<string>('');
  const [unitRateInput, setUnitRateInput] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('');
  const [buyFeePctInput, setBuyFeePctInput] = useState<string>('0');
  const [noteInput, setNoteInput] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Tracks the 2 fields the user edited most recently so the 3rd auto-computes
  const [driverFields, setDriverFields] = useState<[TripletField, TripletField]>([
    'totalSpent',
    'unitRate',
  ]);

  // Optional sell fee % & custom target profit %
  const [sellFeePctInput, setSellFeePctInput] = useState<string>(() => {
    try {
      return localStorage.getItem(LS_SELL_FEE_KEY) ?? '0';
    } catch {
      return '0';
    }
  });
  const [customTargetPctInput, setCustomTargetPctInput] = useState<string>('15');

  // Keep entryCurrency synced when global currency switches if user hasn't typed yet
  useEffect(() => {
    if (!totalSpentInput && !unitRateInput && !amountInput) {
      setEntryCurrency(currency);
    }
  }, [currency, totalSpentInput, unitRateInput, amountInput]);

  // Persist purchases in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LS_PURCHASES_KEY, JSON.stringify(purchasesByCoin));
    } catch {
      // ignore storage quota errors
    }
  }, [purchasesByCoin]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_SELL_FEE_KEY, sellFeePctInput);
    } catch {
      // ignore
    }
  }, [sellFeePctInput]);

  const usdToMyr = snapshot?.usdToMyr ?? 4.35;
  const activeCoin =
    snapshot?.coins.find((c) => c.id === selectedCoinId) ?? snapshot?.coins[0];
  const coinConfig =
    SHARIAH_ALLOWLIST.find((c) => c.id === selectedCoinId) ?? SHARIAH_ALLOWLIST[0];

  const livePriceActive = activeCoin
    ? currency === 'MYR'
      ? activeCoin.priceMyr
      : activeCoin.priceUsd
    : 0;
  const livePriceSecondary = activeCoin
    ? currency === 'MYR'
      ? activeCoin.priceUsd
      : activeCoin.priceMyr
    : 0;
  const secondaryCurrency: CurrencyCode = currency === 'MYR' ? 'USD' : 'MYR';
  const livePriceForEntryCurrency = activeCoin
    ? entryCurrency === 'MYR'
      ? activeCoin.priceMyr
      : activeCoin.priceUsd
    : 0;

  const coinDecimals = activeCoin && activeCoin.priceUsd >= 500 ? 8 : 6;
  const displayCoinDecimals = activeCoin && activeCoin.priceUsd >= 500 ? 6 : 4;

  // Determine which of the 3 triplet fields is auto-computed
  const autoSolvedField: TripletField = useMemo(() => {
    const all: TripletField[] = ['totalSpent', 'unitRate', 'amount'];
    return all.find((f) => !driverFields.includes(f)) ?? 'amount';
  }, [driverFields]);

  const handleTripletChange = (field: TripletField, rawValue: string) => {
    setFormError(null);

    let nextTotal = field === 'totalSpent' ? rawValue : totalSpentInput;
    let nextRate = field === 'unitRate' ? rawValue : unitRateInput;
    let nextAmount = field === 'amount' ? rawValue : amountInput;

    // Update the 2 most-recently-edited fields
    const nextDrivers: [TripletField, TripletField] =
      driverFields[1] === field
        ? driverFields
        : [driverFields[1], field];
    setDriverFields(nextDrivers);

    const nextSolveFor: TripletField =
      (['totalSpent', 'unitRate', 'amount'] as TripletField[]).find(
        (f) => !nextDrivers.includes(f)
      ) ?? 'amount';

    const resolved = resolvePurchaseTriplet({
      amount: Number(nextAmount) || 0,
      totalSpent: Number(nextTotal) || 0,
      unitRate: Number(nextRate) || 0,
      solveFor: nextSolveFor,
    });

    if (nextSolveFor === 'amount') {
      nextAmount =
        resolved.amount > 0 ? formatSmartNumber(resolved.amount, coinDecimals) : '';
    } else if (nextSolveFor === 'unitRate') {
      nextRate = resolved.unitRate > 0 ? formatSmartNumber(resolved.unitRate, 2) : '';
    } else if (nextSolveFor === 'totalSpent') {
      nextTotal =
        resolved.totalSpent > 0 ? formatSmartNumber(resolved.totalSpent, 2) : '';
    }

    setTotalSpentInput(nextTotal);
    setUnitRateInput(nextRate);
    setAmountInput(nextAmount);
  };

  const handleUseLivePrice = () => {
    if (livePriceForEntryCurrency <= 0) return;
    handleTripletChange('unitRate', formatSmartNumber(livePriceForEntryCurrency, 2));
  };

  const handleAddPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const amount = Number(amountInput);
    const totalSpent = Number(totalSpentInput);
    const unitRate = Number(unitRateInput);
    const buyFeePct = Math.max(0, Number(buyFeePctInput) || 0);

    const resolved = resolvePurchaseTriplet({
      amount,
      totalSpent,
      unitRate,
    });

    if (resolved.amount <= 0 || resolved.totalSpent <= 0 || resolved.unitRate <= 0) {
      setFormError(
        'Please enter any two positive numbers (e.g., Coin Amount & Total Paid, or Total Paid & Buy Rate).'
      );
      return;
    }

    const existingList = purchasesByCoin[selectedCoinId] ?? [];
    const newEntry: PurchaseEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      coinId: selectedCoinId,
      currency: entryCurrency,
      amount: resolved.amount,
      unitRate: resolved.unitRate,
      totalSpent: resolved.totalSpent,
      buyFeePct,
      note: noteInput.trim() || `Purchase #${existingList.length + 1}`,
      createdAt: new Date().toISOString(),
    };

    setPurchasesByCoin((prev) => ({
      ...prev,
      [selectedCoinId]: [...(prev[selectedCoinId] ?? []), newEntry],
    }));

    setTotalSpentInput('');
    setUnitRateInput('');
    setAmountInput('');
    setNoteInput('');
  };

  const handleDeletePurchase = (id: string) => {
    setPurchasesByCoin((prev) => ({
      ...prev,
      [selectedCoinId]: (prev[selectedCoinId] ?? []).filter((p) => p.id !== id),
    }));
  };

  const handleClearCoinPurchases = () => {
    setPurchasesByCoin((prev) => ({
      ...prev,
      [selectedCoinId]: [],
    }));
  };

  const handleCommitSimulatedPurchase = (params: {
    spend: number;
    buyPrice: number;
    amount: number;
    currency: CurrencyCode;
  }) => {
    const existingList = purchasesByCoin[selectedCoinId] ?? [];
    const newEntry: PurchaseEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      coinId: selectedCoinId,
      currency: params.currency,
      amount: params.amount,
      unitRate: params.buyPrice,
      totalSpent: params.spend,
      buyFeePct: 0,
      note: `Simulated Buy #${existingList.length + 1}`,
      createdAt: new Date().toISOString(),
    };
    setPurchasesByCoin((prev) => ({
      ...prev,
      [selectedCoinId]: [...(prev[selectedCoinId] ?? []), newEntry],
    }));
  };

  const handleLoadSamplePurchases = () => {
    const baseRate =
      livePriceActive > 0
        ? livePriceActive
        : currency === 'MYR'
        ? 280000
        : 65000;
    const r1 = Number((baseRate * 0.92).toFixed(2));
    const r2 = Number((baseRate * 1.06).toFixed(2));
    const spend1 = currency === 'MYR' ? 250 : 60;
    const spend2 = currency === 'MYR' ? 500 : 120;

    const sample: PurchaseEntry[] = [
      {
        id: `sample-1-${Date.now()}`,
        coinId: selectedCoinId,
        currency,
        amount: Number((spend1 / r1).toFixed(coinDecimals)),
        unitRate: r1,
        totalSpent: spend1,
        buyFeePct: 0,
        note: 'Purchase #1 (Dip Buy)',
        createdAt: new Date().toISOString(),
      },
      {
        id: `sample-2-${Date.now() + 1}`,
        coinId: selectedCoinId,
        currency,
        amount: Number((spend2 / r2).toFixed(coinDecimals)),
        unitRate: r2,
        totalSpent: spend2,
        buyFeePct: 0,
        note: 'Purchase #2 (Follow-Up DCA)',
        createdAt: new Date().toISOString(),
      },
    ];

    setPurchasesByCoin((prev) => ({
      ...prev,
      [selectedCoinId]: sample,
    }));
  };

  const activePurchases = purchasesByCoin[selectedCoinId] ?? [];
  const sellFeePct = Math.max(0, Math.min(20, Number(sellFeePctInput) || 0));

  const summary = useMemo(
    () =>
      calculatePurchaseSummary({
        purchases: activePurchases,
        currentPriceInCurrency: livePriceActive,
        targetCurrency: currency,
        usdToMyr,
        sellFeePct,
      }),
    [activePurchases, livePriceActive, currency, usdToMyr, sellFeePct]
  );

  const unifiedPortfolio = useMemo(
    () =>
      calculateUnifiedPortfolioSummary({
        purchasesByCoin,
        coins: snapshot?.coins ?? [],
        targetCurrency: currency,
        usdToMyr,
        sellFeePct,
      }),
    [purchasesByCoin, snapshot?.coins, currency, usdToMyr, sellFeePct]
  );

  const presetTargets = [0, 5, 10, 25, 50, 100];
  const targetProjections = useMemo(() => {
    const customPct = Number(customTargetPctInput);
    const pctList =
      Number.isFinite(customPct) &&
      customPct > 0 &&
      !presetTargets.includes(customPct)
        ? [...presetTargets, customPct].sort((a, b) => a - b)
        : presetTargets;

    return pctList.map((pct) =>
      calculateTargetProfitRate({
        totalCost: summary.totalCost,
        totalCoins: summary.totalCoins,
        currentPriceInCurrency: livePriceActive,
        targetProfitPct: pct,
        sellFeePct,
      })
    );
  }, [summary.totalCost, summary.totalCoins, livePriceActive, sellFeePct, customTargetPctInput]);

  const breakEvenSecondary = convertCurrencyAmount(
    summary.breakEvenPrice,
    currency,
    secondaryCurrency,
    usdToMyr
  );
  const totalCostSecondary = convertCurrencyAmount(
    summary.totalCost,
    currency,
    secondaryCurrency,
    usdToMyr
  );

  return (
    <div className="space-y-6">
      {/* Header & 7-Coin SAC Selector */}
      <div className="nv-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-sm bg-[#76B900] text-[#0B0B0B] flex items-center justify-center shrink-0">
                <Calculator className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-[#F2F2F2]">
                Spot Buy & Break-Even Calculator
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-[#8E8E8E] mt-1">
              Log multiple spot purchases at different amounts, prices, and rates to see
              your combined coins, exact break-even price, and target profit rates.
            </p>
          </div>

          {/* Live Price Telemetry Box for Selected Coin */}
          {activeCoin && (
            <div className="flex items-center gap-3 nv-recessed px-3.5 py-2.5 shrink-0">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-slate-500 dark:text-[#9A9A9A]">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      autoRefreshEnabled
                        ? 'bg-[#76B900] animate-pulse'
                        : 'bg-amber-500'
                    }`}
                  />
                  LIVE {activeCoin.symbol} SPOT
                  <span className="tabular-nums">
                    ({autoRefreshEnabled ? `${secondsUntilNextRefresh}s` : 'Paused'})
                  </span>
                </div>
                <div className="text-base font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                  {formatDirectCurrency(livePriceActive, currency)}{' '}
                  <span className="text-xs font-medium text-slate-500 dark:text-[#8E8E8E]">
                    ({formatDirectCurrency(livePriceSecondary, secondaryCurrency)})
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={refreshLiveSpotPrices}
                disabled={isRefreshingLive}
                title="Refresh live spot price"
                className="p-2 nv-btn-secondary text-[#4D7C0F] dark:text-[#76B900]"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isRefreshingLive ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          )}
        </div>

        {/* View Switcher: Coin Calculator vs. All 7 Coins Portfolio vs. Swing Sim */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-[#303030]">
          <div
            role="tablist"
            aria-label="Buy Calculator view switcher"
            className="flex flex-wrap sm:inline-flex gap-0.5 rounded-sm bg-slate-200/80 dark:bg-[#181818] p-0.5 border border-slate-300 dark:border-[#333333] max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'coin'}
              onClick={() => setViewMode('coin')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-sm text-xs transition-colors ${
                viewMode === 'coin'
                  ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                  : 'text-slate-600 dark:text-[#A3A3A3] font-semibold hover:text-slate-900 dark:hover:text-[#F2F2F2]'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Coin Calc</span>
              <span className="hidden sm:inline">Coin Calculator</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'portfolio'}
              onClick={() => setViewMode('portfolio')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-sm text-xs transition-colors ${
                viewMode === 'portfolio'
                  ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                  : 'text-slate-600 dark:text-[#A3A3A3] font-semibold hover:text-slate-900 dark:hover:text-[#F2F2F2]'
              }`}
            >
              <PieChartIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Portfolio</span>
              <span className="hidden sm:inline">All 7 Coins Portfolio</span>
              {unifiedPortfolio.activeCoinCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold leading-none tabular-nums ${
                    viewMode === 'portfolio'
                      ? 'bg-[#0B0B0B]/20 text-[#0B0B0B]'
                      : 'bg-[#76B900]/20 text-[#4D7C0F] dark:text-[#8CE000]'
                  }`}
                >
                  {unifiedPortfolio.activeCoinCount}
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'swing-sim'}
              onClick={() => setViewMode('swing-sim')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-sm text-xs transition-colors ${
                viewMode === 'swing-sim'
                  ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                  : 'text-slate-600 dark:text-[#A3A3A3] font-semibold hover:text-slate-900 dark:hover:text-[#F2F2F2]'
              }`}
            >
              <Activity className="w-3.5 h-3.5 shrink-0" />
              <span>Swing Sim</span>
            </button>
          </div>

          {unifiedPortfolio.totalLiveValue > 0 && (
            <button
              type="button"
              onClick={() => setViewMode('portfolio')}
              className="text-xs font-mono font-semibold text-[#4D7C0F] dark:text-[#8CE000] hover:underline tabular-nums"
            >
              Total Spot Portfolio:{' '}
              <strong>
                {formatDirectCurrency(unifiedPortfolio.totalLiveValue, currency)}
              </strong>{' '}
              ({formatSignedPct(unifiedPortfolio.totalUnrealizedPnlPct, 1)})
            </button>
          )}
        </div>

        {/* Strict 7 SAC Coin Switcher (shown in Coin Calculator & Swing Sim views) */}
        {(viewMode === 'coin' || viewMode === 'swing-sim') && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {SHARIAH_ALLOWLIST.map((cfg) => {
              const isSelected = cfg.id === selectedCoinId;
              const count = (purchasesByCoin[cfg.id] ?? []).length;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => {
                    setSelectedCoinId(cfg.id);
                    setTotalSpentInput('');
                    setUnitRateInput('');
                    setAmountInput('');
                    setFormError(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs whitespace-nowrap border transition-colors shrink-0 ${
                    isSelected
                      ? 'bg-[#76B900] text-[#0B0B0B] border-[#76B900] font-bold'
                      : 'nv-recessed text-slate-700 dark:text-[#D4D4D4] font-semibold hover:border-[#76B900] dark:hover:border-[#76B900]'
                  }`}
                >
                  <span className="font-mono">{cfg.symbol}</span>
                  <span
                    className={`hidden sm:inline font-normal ${
                      isSelected ? 'text-[#0B0B0B]/80 font-medium' : 'text-slate-500 dark:text-[#8E8E8E]'
                    }`}
                  >
                    {cfg.name}
                  </span>
                  {count > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold leading-none tabular-nums ${
                        isSelected
                          ? 'bg-[#0B0B0B]/20 text-[#0B0B0B]'
                          : 'bg-[#76B900]/20 text-[#4D7C0F] dark:text-[#8CE000]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {viewMode === 'portfolio' ? (
        <UnifiedPortfolioPanel
          portfolio={unifiedPortfolio}
          onSelectCoin={(coinId) => {
            setSelectedCoinId(coinId);
            setViewMode('coin');
          }}
        />
      ) : viewMode === 'swing-sim' ? (
        <SwingSimulatorPanel
          coinId={selectedCoinId}
          coinSymbol={coinConfig.symbol}
          coinName={coinConfig.name}
          coinDecimals={displayCoinDecimals}
          currency={currency}
          usdToMyr={usdToMyr}
          livePriceUsd={activeCoin?.priceUsd ?? 0}
          livePriceActive={livePriceActive}
          portfolioCoins={summary.totalCoins}
          portfolioCostActive={summary.totalCost}
        />
      ) : (
        <>
          {/* Main Grid: Add Purchase Form (Left) + Break-Even & Profit Summary (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add Purchase Form */}
        <form
          onSubmit={handleAddPurchase}
          className="lg:col-span-5 nv-panel p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
                Add {coinConfig.symbol} Purchase
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
                Enter any 2 values — the 3rd calculates automatically
              </p>
            </div>
            {/* Per-Entry Currency Toggle */}
            <div
              role="group"
              aria-label="Purchase currency"
              className="inline-flex rounded-sm bg-slate-200/80 dark:bg-[#181818] p-0.5 border border-slate-300 dark:border-[#333333]"
            >
              <button
                type="button"
                onClick={() => setEntryCurrency('MYR')}
                className={`px-2 py-1 rounded-sm text-xs transition-colors ${
                  entryCurrency === 'MYR'
                    ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                    : 'text-slate-600 dark:text-[#A3A3A3] font-semibold'
                }`}
              >
                MYR
              </button>
              <button
                type="button"
                onClick={() => setEntryCurrency('USD')}
                className={`px-2 py-1 rounded-sm text-xs transition-colors ${
                  entryCurrency === 'USD'
                    ? 'bg-[#76B900] text-[#0B0B0B] font-bold'
                    : 'text-slate-600 dark:text-[#A3A3A3] font-semibold'
                }`}
              >
                USD
              </button>
            </div>
          </div>

          {/* Field 1: Total Paid */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="calc-total-spent"
                className="text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]"
              >
                Total Paid ({entryCurrency === 'MYR' ? 'MYR RM' : 'USD $'})
              </label>
              {autoSolvedField === 'totalSpent' && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000]">
                  Auto-calculated
                </span>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400 dark:text-[#7A7A7A]">
                {entryCurrency === 'MYR' ? 'RM' : '$'}
              </span>
              <input
                id="calc-total-spent"
                type="number"
                min="0"
                step="any"
                placeholder={entryCurrency === 'MYR' ? 'e.g. 250' : 'e.g. 60'}
                value={totalSpentInput}
                onChange={(e) => handleTripletChange('totalSpent', e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 text-sm font-mono font-bold tabular-nums nv-input"
              />
            </div>
          </div>

          {/* Field 2: Coin Amount Bought */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="calc-coin-amount"
                className="text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]"
              >
                Amount Bought ({coinConfig.symbol})
              </label>
              {autoSolvedField === 'amount' && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000]">
                  Auto-calculated
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="calc-coin-amount"
                type="number"
                min="0"
                step="any"
                placeholder={coinConfig.id === 'bitcoin' ? 'e.g. 0.001' : 'e.g. 0.5'}
                value={amountInput}
                onChange={(e) => handleTripletChange('amount', e.target.value)}
                className="w-full pl-3.5 pr-14 py-2.5 text-sm font-mono font-bold tabular-nums nv-input"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400 dark:text-[#7A7A7A]">
                {coinConfig.symbol}
              </span>
            </div>
          </div>

          {/* Field 3: Buy Price / Rate per Coin */}
          <div>
            <div className="flex items-center justify-between mb-1 gap-2">
              <label
                htmlFor="calc-unit-rate"
                className="text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]"
              >
                Buy Rate ({entryCurrency === 'MYR' ? 'RM' : '$'} per 1 {coinConfig.symbol})
              </label>
              <div className="flex items-center gap-1.5">
                {autoSolvedField === 'unitRate' && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000]">
                    Auto-calculated
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleUseLivePrice}
                  className="text-[11px] font-semibold text-[#4D7C0F] dark:text-[#8CE000] hover:underline"
                >
                  Use Live Price
                </button>
              </div>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400 dark:text-[#7A7A7A]">
                {entryCurrency === 'MYR' ? 'RM' : '$'}
              </span>
              <input
                id="calc-unit-rate"
                type="number"
                min="0"
                step="any"
                placeholder={
                  livePriceForEntryCurrency > 0
                    ? `e.g. ${Math.round(livePriceForEntryCurrency)}`
                    : 'e.g. 250000'
                }
                value={unitRateInput}
                onChange={(e) => handleTripletChange('unitRate', e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 text-sm font-mono font-bold tabular-nums nv-input"
              />
            </div>
          </div>

          {/* Optional Buy Fee % & Label */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="calc-buy-fee"
                className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1"
              >
                Buy Fee % (Optional)
              </label>
              <input
                id="calc-buy-fee"
                type="number"
                min="0"
                max="15"
                step="0.05"
                value={buyFeePctInput}
                onChange={(e) => setBuyFeePctInput(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono font-bold tabular-nums nv-input"
              />
            </div>
            <div>
              <label
                htmlFor="calc-note"
                className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4] mb-1"
              >
                Label / Note (Optional)
              </label>
              <input
                id="calc-note"
                type="text"
                maxLength={40}
                placeholder={`Purchase #${activePurchases.length + 1}`}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="w-full px-3 py-2 text-xs nv-input"
              />
            </div>
          </div>

          {formError && (
            <div className="rounded-sm bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-700 dark:text-[#FF6B6B]">
              {formError}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm nv-btn-primary"
            >
              <Plus className="w-4 h-4" />
              Add Purchase #{activePurchases.length + 1}
            </button>

            {activePurchases.length === 0 && (
              <button
                type="button"
                onClick={handleLoadSamplePurchases}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs nv-btn-secondary"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#4D7C0F] dark:text-[#76B900]" />
                Load Example
              </button>
            )}
          </div>

          <div className="flex items-start gap-2 pt-2 border-t border-slate-200 dark:border-[#303030] text-[11px] text-slate-500 dark:text-[#8E8E8E]">
            <ShieldCheck className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
            <span>
              Saved locally in your browser. Mixed MYR & USD purchases convert
              automatically using live FX (<strong>1 USD = RM {usdToMyr.toFixed(4)}</strong>).
            </span>
          </div>
        </form>

        {/* Right: Break-Even & Live Profit Dashboard */}
        <div className="lg:col-span-7 space-y-5">
          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* KPI 1: Total Coins Held */}
            <div className="nv-panel p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9A9A9A] mb-1">
                <span className="font-semibold">Total {coinConfig.symbol} Owned</span>
                <Coins className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
              </div>
              <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                {summary.totalCoins > 0
                  ? `${summary.totalCoins.toFixed(displayCoinDecimals)} ${coinConfig.symbol}`
                  : `0 ${coinConfig.symbol}`}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#8E8E8E] mt-1 tabular-nums">
                Across {summary.purchaseCount}{' '}
                {summary.purchaseCount === 1 ? 'purchase' : 'purchases'}
              </div>
            </div>

            {/* KPI 2: Total Capital Invested */}
            <div className="nv-panel p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9A9A9A] mb-1">
                <span className="font-semibold">Total Capital Invested</span>
                <span className="text-[11px] font-mono font-bold text-slate-400 dark:text-[#7A7A7A]">
                  {currency}
                </span>
              </div>
              <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                {formatDirectCurrency(summary.totalCost, currency)}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-[#8E8E8E] mt-1 tabular-nums">
                ≈ {formatDirectCurrency(totalCostSecondary, secondaryCurrency)}
                {summary.totalBuyFees > 0 &&
                  ` (incl. ${formatDirectCurrency(summary.totalBuyFees, currency)} fees)`}
              </div>
            </div>

            {/* KPI 3: Break-Even Rate (Highlighted) */}
            <div className="rounded bg-[#76B900]/10 border border-[#76B900]/60 p-4">
              <div className="flex items-center justify-between text-xs text-[#4D7C0F] dark:text-[#8CE000] mb-1">
                <span className="font-bold">Break-Even Price (Start Profit)</span>
                <Target className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
              </div>
              <div className="text-xl font-extrabold font-mono text-[#3F6212] dark:text-[#8CE000] tabular-nums">
                {summary.breakEvenPrice > 0
                  ? formatDirectCurrency(summary.breakEvenPrice, currency)
                  : '—'}
              </div>
              <div className="text-xs font-mono text-slate-700 dark:text-[#C5C5C5] mt-1 tabular-nums">
                {summary.breakEvenPrice > 0
                  ? `≈ ${formatDirectCurrency(breakEvenSecondary, secondaryCurrency)} per ${coinConfig.symbol}`
                  : 'Add purchases to compute your break-even rate'}
              </div>
            </div>

            {/* KPI 4: Live Unrealized P&L */}
            <div className="nv-panel p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9A9A9A] mb-1">
                <span className="font-semibold">Live Value & Unrealized P&L</span>
                {summary.unrealizedPnl >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-rose-600 dark:text-[#FF5555]" />
                )}
              </div>
              <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                {summary.totalCoins > 0
                  ? formatDirectCurrency(summary.currentValueNet, currency)
                  : '—'}
              </div>
              <div
                className={`text-xs font-mono font-bold mt-1 tabular-nums ${
                  summary.totalCoins === 0
                    ? 'text-slate-400 dark:text-[#7A7A7A]'
                    : summary.unrealizedPnl >= 0
                    ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                    : 'text-rose-600 dark:text-[#FF5555]'
                }`}
              >
                {summary.totalCoins > 0
                  ? `${summary.unrealizedPnl >= 0 ? '+' : ''}${formatDirectCurrency(
                      summary.unrealizedPnl,
                      currency
                    )} (${formatSignedPct(summary.unrealizedPnlPct, 2)})`
                  : 'Waiting for purchases'}
              </div>
            </div>
          </div>

          {/* Break-Even Distance Status Callout */}
          {summary.totalCoins > 0 && livePriceActive > 0 && (
            <div
              className={`nv-recessed border-l-[3px] p-4 flex items-start gap-3 ${
                summary.isInProfit
                  ? 'border-l-[#76B900]'
                  : 'border-l-amber-500'
              }`}
            >
              {summary.isInProfit ? (
                <CheckCircle2 className="w-5 h-5 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
              ) : (
                <Target className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-[#D4D4D4] tabular-nums">
                {summary.isInProfit ? (
                  <>
                    <strong className="text-[#4D7C0F] dark:text-[#8CE000]">
                      You are in profit!
                    </strong>{' '}
                    Live {coinConfig.symbol} price (
                    <strong>{formatDirectCurrency(livePriceActive, currency)}</strong>) is{' '}
                    <strong>
                      +{formatDirectCurrency(Math.abs(summary.priceDeltaToBreakEven), currency)} (
                      {formatSignedPct(Math.abs(summary.pctGainNeededToBreakEven), 2)})
                    </strong>{' '}
                    above your break-even rate of{' '}
                    <strong>{formatDirectCurrency(summary.breakEvenPrice, currency)}</strong>.
                  </>
                ) : (
                  <>
                    <strong className="text-amber-700 dark:text-amber-300">
                      To break even & start gaining profit:
                    </strong>{' '}
                    {coinConfig.symbol} needs to reach{' '}
                    <strong>{formatDirectCurrency(summary.breakEvenPrice, currency)}</strong>{' '}
                    (a move of{' '}
                    <strong>
                      +{formatDirectCurrency(summary.priceDeltaToBreakEven, currency)} /{' '}
                      {formatSignedPct(summary.pctGainNeededToBreakEven, 2)}
                    </strong>{' '}
                    from the current live price of{' '}
                    <strong>{formatDirectCurrency(livePriceActive, currency)}</strong>).
                  </>
                )}
              </div>
            </div>
          )}

          {/* What-If Next Buy Average-Down Simulator */}
          <WhatIfNextBuyCard
            coinSymbol={coinConfig.symbol}
            coinDecimals={displayCoinDecimals}
            currency={currency}
            usdToMyr={usdToMyr}
            livePrice={livePriceActive}
            sellFeePct={sellFeePct}
            purchases={activePurchases}
            onCommitSimulatedPurchase={handleCommitSimulatedPurchase}
          />

          {/* Target Profit Rate Table & Optional Sell Fee */}
          <div className="nv-panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
                  Target Profit Price Levels
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
                  Exact {coinConfig.symbol} rate needed to lock in net profit
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#C5C5C5]">
                  <span>Sell Fee %:</span>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    step="0.05"
                    value={sellFeePctInput}
                    onChange={(e) => setSellFeePctInput(e.target.value)}
                    className="w-16 px-2 py-1 text-xs font-mono font-bold tabular-nums nv-input"
                  />
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-[#C5C5C5]">
                  <span>Custom Target %:</span>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    step="1"
                    value={customTargetPctInput}
                    onChange={(e) => setCustomTargetPctInput(e.target.value)}
                    className="w-16 px-2 py-1 text-xs font-mono font-bold tabular-nums nv-input"
                  />
                </label>
              </div>
            </div>

            {summary.totalCoins === 0 ? (
              <div className="nv-recessed border-dashed p-6 text-center text-xs text-slate-500 dark:text-[#8E8E8E]">
                Add at least one {coinConfig.symbol} purchase on the left to calculate your
                break-even rate and profit targets.
              </div>
            ) : (
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#333333] text-slate-500 dark:text-[#9A9A9A]">
                      <th className="py-2 pr-3 font-semibold">Target</th>
                      <th className="py-2 px-3 font-semibold">Required Rate ({currency})</th>
                      <th className="py-2 px-3 font-semibold">Vs. Live Price</th>
                      <th className="py-2 px-3 font-semibold">Net Value</th>
                      <th className="py-2 pl-3 font-semibold text-right">Net Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-[#2E2E2E] font-mono tabular-nums">
                    {targetProjections.map((row) => {
                      const isBreakEven = row.targetProfitPct === 0;
                      const isReached =
                        row.pctMoveFromCurrent !== null && row.pctMoveFromCurrent <= 0;
                      return (
                        <tr
                          key={row.targetProfitPct}
                          className={
                            isBreakEven
                              ? 'bg-[#76B900]/10 font-semibold'
                              : ''
                          }
                        >
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-bold ${
                                isBreakEven
                                  ? 'bg-[#76B900] text-[#0B0B0B]'
                                  : 'bg-slate-100 dark:bg-[#181818] text-slate-700 dark:text-[#D4D4D4] border border-slate-200 dark:border-[#333333]'
                              }`}
                            >
                              {isBreakEven ? 'Break-Even (0%)' : `+${row.targetProfitPct}%`}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-[#F2F2F2] whitespace-nowrap">
                            {formatDirectCurrency(row.requiredPrice, currency)}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {row.pctMoveFromCurrent === null ? (
                              '—'
                            ) : isReached ? (
                              <span className="text-[#4D7C0F] dark:text-[#8CE000] font-semibold">
                                Reached ({formatSignedPct(row.pctMoveFromCurrent, 1)})
                              </span>
                            ) : (
                              <span className="text-amber-700 dark:text-amber-400 font-semibold">
                                {formatSignedPct(row.pctMoveFromCurrent, 1)} needed
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-[#C5C5C5] whitespace-nowrap">
                            {formatDirectCurrency(row.projectedNetValue, currency)}
                          </td>
                          <td className="py-2.5 pl-3 text-right font-bold text-[#4D7C0F] dark:text-[#8CE000] whitespace-nowrap">
                            +{formatDirectCurrency(row.projectedNetProfit, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recorded Purchases List */}
      <div className="nv-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
              Recorded {coinConfig.name} ({coinConfig.symbol}) Purchases
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
              Each purchase lot is weighted by its exact coin quantity and cost basis
            </p>
          </div>
          {activePurchases.length > 0 && (
            <button
              type="button"
              onClick={handleClearCoinPurchases}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold text-rose-600 dark:text-[#FF6B6B] bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All {coinConfig.symbol}
            </button>
          )}
        </div>

        {summary.entries.length === 0 ? (
          <div className="nv-recessed border-dashed p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-[#E5E5E5]">
              No {coinConfig.symbol} purchases recorded yet
            </p>
            <p className="text-xs text-slate-500 dark:text-[#8E8E8E] max-w-md mx-auto">
              Example: Enter <strong>250 MYR</strong> and <strong>0.001 BTC</strong> for
              your first buy, then add your second buy at a different amount and rate. We’ll
              instantly calculate your combined {coinConfig.symbol} and break-even price.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#333333] text-slate-500 dark:text-[#9A9A9A]">
                  <th className="py-2 pr-3 font-semibold"># / Note</th>
                  <th className="py-2 px-3 font-semibold">Amount ({coinConfig.symbol})</th>
                  <th className="py-2 px-3 font-semibold">Buy Rate</th>
                  <th className="py-2 px-3 font-semibold">Total Paid</th>
                  <th className="py-2 px-3 font-semibold">Lot P&L vs. Live</th>
                  <th className="py-2 pl-3 font-semibold text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#2E2E2E] font-mono tabular-nums">
                {summary.entries.map((entry, idx) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-3 font-sans">
                      <div className="font-semibold text-slate-900 dark:text-[#F2F2F2]">
                        {entry.note || `Purchase #${idx + 1}`}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-[#8A8A8A]">
                        Logged in {entry.currency}
                        {entry.buyFeePct > 0 ? ` • ${entry.buyFeePct}% fee` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-[#F2F2F2] whitespace-nowrap">
                      {entry.amount.toFixed(displayCoinDecimals)} {coinConfig.symbol}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-800 dark:text-[#E5E5E5]">
                        {formatDirectCurrency(entry.convertedUnitRate, currency)}
                      </div>
                      {entry.currency !== currency && (
                        <div className="text-[10px] text-slate-400 dark:text-[#8A8A8A]">
                          Orig: {formatDirectCurrency(entry.unitRate, entry.currency)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-800 dark:text-[#E5E5E5]">
                        {formatDirectCurrency(entry.convertedTotalCost, currency)}
                      </div>
                      {entry.currency !== currency && (
                        <div className="text-[10px] text-slate-400 dark:text-[#8A8A8A]">
                          Orig: {formatDirectCurrency(entry.totalSpent, entry.currency)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-bold ${
                          entry.lotPnl >= 0
                            ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                            : 'text-rose-600 dark:text-[#FF5555]'
                        }`}
                      >
                        {entry.lotPnl >= 0 ? '+' : ''}
                        {formatDirectCurrency(entry.lotPnl, currency)} (
                        {formatSignedPct(entry.lotPnlPct, 1)})
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeletePurchase(entry.id)}
                        aria-label={`Remove ${entry.note || `Purchase #${idx + 1}`}`}
                        className="p-1.5 rounded-sm text-slate-400 hover:text-rose-600 dark:hover:text-[#FF5555] hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
};

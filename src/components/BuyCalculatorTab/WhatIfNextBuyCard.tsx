import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, Plus, SlidersHorizontal } from 'lucide-react';
import type {
  AllowedSymbol,
  CurrencyCode,
  PurchaseEntry,
} from '../../types/market';
import { simulateNextBuy } from '../../utils/purchaseCalc';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';

interface WhatIfNextBuyCardProps {
  coinSymbol: AllowedSymbol;
  coinDecimals: number;
  currency: CurrencyCode;
  usdToMyr: number;
  livePrice: number;
  sellFeePct: number;
  purchases: PurchaseEntry[];
  onCommitSimulatedPurchase: (params: {
    spend: number;
    buyPrice: number;
    amount: number;
    currency: CurrencyCode;
  }) => void;
}

export const WhatIfNextBuyCard: React.FC<WhatIfNextBuyCardProps> = ({
  coinSymbol,
  coinDecimals,
  currency,
  usdToMyr,
  livePrice,
  sellFeePct,
  purchases,
  onCommitSimulatedPurchase,
}) => {
  const [nextSpendInput, setNextSpendInput] = useState<string>(
    currency === 'MYR' ? '500' : '100'
  );
  const [nextPriceInput, setNextPriceInput] = useState<string>(
    livePrice > 0 ? String(Number(livePrice.toFixed(2))) : ''
  );

  // Sync default spend/price cleanly when switching coin or global currency
  useEffect(() => {
    setNextSpendInput(currency === 'MYR' ? '500' : '100');
  }, [currency]);

  useEffect(() => {
    if (livePrice > 0) {
      setNextPriceInput(String(Number(livePrice.toFixed(2))));
    }
  }, [coinSymbol, currency, livePrice]);

  const nextSpend = Math.max(0, Number(nextSpendInput) || 0);
  const nextBuyPrice = Math.max(0, Number(nextPriceInput) || 0);

  const sim = useMemo(
    () =>
      simulateNextBuy({
        purchases,
        currentPriceInCurrency: livePrice,
        targetCurrency: currency,
        usdToMyr,
        sellFeePct,
        nextSpend,
        nextBuyPrice,
      }),
    [purchases, livePrice, currency, usdToMyr, sellFeePct, nextSpend, nextBuyPrice]
  );

  if (purchases.length === 0) return null;

  const spendPresets = currency === 'MYR' ? [100, 250, 500, 1000] : [25, 50, 100, 250];
  const dipPresets = [
    { label: 'Live', factor: 1 },
    { label: '-5% Dip', factor: 0.95 },
    { label: '-10% Dip', factor: 0.9 },
    { label: '-15% Dip', factor: 0.85 },
  ];

  const canCommit = sim.addedCoins > 0 && nextSpend > 0 && nextBuyPrice > 0;

  return (
    <div className="nv-panel p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
              “What-If Next Buy” Average-Down Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-[#8E8E8E] mt-0.5">
            Preview how buying more {coinSymbol} changes your Break-Even Price before you
            commit
          </p>
        </div>
      </div>

      {/* Inputs Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Planned Next Spend */}
        <div className="space-y-2">
          <label
            htmlFor="what-if-spend"
            className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]"
          >
            Planned Next Buy ({currency === 'MYR' ? 'MYR RM' : 'USD $'})
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400 dark:text-[#7A7A7A]">
              {currency === 'MYR' ? 'RM' : '$'}
            </span>
            <input
              id="what-if-spend"
              type="number"
              min="0"
              step="any"
              value={nextSpendInput}
              onChange={(e) => setNextSpendInput(e.target.value)}
              className="w-full pl-10 pr-3 py-2 text-sm font-mono font-bold tabular-nums nv-input"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {spendPresets.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setNextSpendInput(String(p))}
                className="px-2 py-1 text-[11px] font-mono nv-btn-secondary hover:border-[#76B900] dark:hover:border-[#76B900]"
              >
                {currency === 'MYR' ? `RM ${p}` : `$${p}`}
              </button>
            ))}
          </div>
        </div>

        {/* Hypothetical Buy Price */}
        <div className="space-y-2">
          <label
            htmlFor="what-if-price"
            className="block text-xs font-semibold text-slate-700 dark:text-[#D4D4D4]"
          >
            Hypothetical {coinSymbol} Buy Rate ({currency === 'MYR' ? 'RM' : '$'})
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400 dark:text-[#7A7A7A]">
              {currency === 'MYR' ? 'RM' : '$'}
            </span>
            <input
              id="what-if-price"
              type="number"
              min="0"
              step="any"
              value={nextPriceInput}
              onChange={(e) => setNextPriceInput(e.target.value)}
              className="w-full pl-10 pr-3 py-2 text-sm font-mono font-bold tabular-nums nv-input"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {dipPresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  if (livePrice > 0) {
                    setNextPriceInput(String(Number((livePrice * preset.factor).toFixed(2))));
                  }
                }}
                className="px-2 py-1 text-[11px] font-mono nv-btn-secondary hover:border-[#76B900] dark:hover:border-[#76B900]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Before -> After Preview Box */}
      <div className="nv-recessed p-4 space-y-3 tabular-nums">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-[#C5C5C5]">
            Projected Break-Even Impact
          </span>
          {canCommit && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold ${
                sim.improvesBreakEven
                  ? 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000]'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }`}
            >
              {sim.improvesBreakEven && <ArrowDownRight className="w-3.5 h-3.5" />}
              {sim.breakEvenDelta <= 0 ? '' : '+'}
              {formatDirectCurrency(sim.breakEvenDelta, currency)} (
              {formatSignedPct(sim.breakEvenDeltaPct, 2)})
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="nv-panel p-2.5">
            <div className="text-[11px] text-slate-500 dark:text-[#8E8E8E]">
              Break-Even Rate
            </div>
            <div className="mt-1 flex items-center flex-wrap gap-1 font-mono font-bold text-slate-900 dark:text-[#F2F2F2]">
              <span className="line-through text-slate-400 dark:text-[#7A7A7A] font-medium">
                {formatDirectCurrency(sim.oldBreakEvenPrice, currency)}
              </span>
              <ArrowRight className="w-3 h-3 text-[#4D7C0F] dark:text-[#76B900] shrink-0" />
              <span className="text-[#4D7C0F] dark:text-[#8CE000]">
                {formatDirectCurrency(sim.newBreakEvenPrice, currency)}
              </span>
            </div>
          </div>

          <div className="nv-panel p-2.5">
            <div className="text-[11px] text-slate-500 dark:text-[#8E8E8E]">
              New Total {coinSymbol}
            </div>
            <div className="mt-1 font-mono font-bold text-slate-900 dark:text-[#F2F2F2]">
              {sim.newTotalCoins.toFixed(coinDecimals)} {coinSymbol}
            </div>
            <div className="text-[10px] font-mono text-[#4D7C0F] dark:text-[#8CE000] font-semibold">
              +{sim.addedCoins.toFixed(coinDecimals)} {coinSymbol} added
            </div>
          </div>

          <div className="nv-panel p-2.5">
            <div className="text-[11px] text-slate-500 dark:text-[#8E8E8E]">
              New Total Invested
            </div>
            <div className="mt-1 font-mono font-bold text-slate-900 dark:text-[#F2F2F2]">
              {formatDirectCurrency(sim.newTotalCost, currency)}
            </div>
            <div className="text-[10px] font-mono text-slate-500 dark:text-[#8E8E8E]">
              {sim.newPctGainNeededToBreakEven <= 0
                ? 'In profit at live price'
                : `${formatSignedPct(sim.newPctGainNeededToBreakEven, 1)} needed to break even`}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-slate-500 dark:text-[#8E8E8E]">
            Preview only — nothing is saved until you click commit.
          </span>
          <button
            type="button"
            disabled={!canCommit}
            onClick={() =>
              onCommitSimulatedPurchase({
                spend: nextSpend,
                buyPrice: nextBuyPrice,
                amount: sim.addedCoins,
                currency,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs nv-btn-primary"
          >
            <Plus className="w-3.5 h-3.5" />
            Commit as Real Purchase
          </button>
        </div>
      </div>
    </div>
  );
};

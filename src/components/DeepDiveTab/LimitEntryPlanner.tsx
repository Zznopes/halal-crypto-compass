import React, { useEffect, useState } from 'react';
import { Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import type { CoinAnalysis } from '../../types/market';
import {
  convertUsdToCurrency,
  formatDirectCurrency,
} from '../../utils/formatters';
import { ExplainTooltip } from '../Layout/ExplainTooltip';

interface LimitEntryPlannerProps {
  coin: CoinAnalysis;
}

export const LimitEntryPlanner: React.FC<LimitEntryPlannerProps> = ({ coin }) => {
  const { currency, snapshot } = useAppContext();
  const usdToMyr = snapshot?.usdToMyr ?? 4.35;

  const [budgetInput, setBudgetInput] = useState<string>(
    currency === 'MYR' ? '300' : '100'
  );

  useEffect(() => {
    setBudgetInput(currency === 'MYR' ? '300' : '100');
  }, [currency]);

  const budget = Math.max(0, Math.min(1e12, Number(budgetInput) || 0));
  const spot = convertUsdToCurrency(coin.priceUsd, currency, usdToMyr);
  const s1 = convertUsdToCurrency(coin.indicators.support1Usd, currency, usdToMyr);
  const s2 = convertUsdToCurrency(coin.indicators.support2Usd, currency, usdToMyr);

  // Luno Malaysia fee comparison (Instant Buy ~1.50% vs Exchange Taker ~0.60% vs Exchange Maker ~0.40% / Post-Only)
  const instantBuyFee = budget * 0.015;
  const exchangeTakerFee = budget * 0.006;
  const exchangeMakerFee = budget * 0.004;
  const feeSavingsVsInstant = instantBuyFee - exchangeMakerFee;

  // Build 3 disciplined Maker Limit prices strictly below spot
  const t1Price = spot * 0.98;
  const t2Candidate = s1 < spot * 0.975 && s1 > 0 ? s1 : spot * 0.95;
  const t2Price = Math.min(t1Price * 0.97, t2Candidate);
  const t3Candidate = s2 < t2Price * 0.975 && s2 > 0 ? s2 : spot * 0.9;
  const t3Price = Math.min(t2Price * 0.96, t3Candidate);

  const tranches = [
    {
      name: 'Tranche 1 — Initial Pullback (40%)',
      weight: 0.4,
      targetPrice: t1Price,
      note: '2.0% below spot to avoid instant taker spread',
    },
    {
      name: 'Tranche 2 — Support 1 Floor (35%)',
      weight: 0.35,
      targetPrice: t2Price,
      note: 'Aligned with 30-day buyer support / -5% cushion',
    },
    {
      name: 'Tranche 3 — Deep Margin of Safety (25%)',
      weight: 0.25,
      targetPrice: t3Price,
      note: 'Aligned with 90-day support / -10% wick catcher',
    },
  ].map((t) => {
    const alloc = budget * t.weight;
    const units = t.targetPrice > 0 ? alloc / t.targetPrice : 0;
    const discountPct = spot > 0 ? ((t.targetPrice - spot) / spot) * 100 : 0;
    return { ...t, alloc, units, discountPct };
  });

  const totalUnits = tranches.reduce((acc, t) => acc + t.units, 0);
  const blendedEntry = totalUnits > 0 ? budget / totalUnits : 0;
  const unitDecimals = coin.priceUsd >= 500 ? 6 : 4;

  const presets =
    currency === 'MYR' ? [100, 300, 500, 1000, 2000] : [25, 50, 100, 250, 500];

  return (
    <div className="luno-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA]" />
              <h3 className="text-base font-bold text-[#12326B] dark:text-white">
                Exchange Maker Limit Planner
              </h3>
              <ExplainTooltip termKey="makerLimit" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Replace Instant Buy fees with 3 calm Post-Only spot limit orders
            </p>
          </div>
        </div>

        {/* Budget Input */}
        <div>
          <label
            htmlFor="limit-planner-budget"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
          >
            Planned Spot Investment ({currency === 'MYR' ? 'RM' : 'USD $'})
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[140px]">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                {currency === 'MYR' ? 'RM' : '$'}
              </span>
              <input
                id="limit-planner-budget"
                type="number"
                min="0"
                step="10"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                className="w-full pl-10 pr-3 py-2 text-sm font-bold tabular-nums luno-input"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setBudgetInput(String(p))}
                  className="px-2.5 py-1.5 text-xs rounded-full luno-btn-secondary hover:border-[#1D63DC]"
                >
                  {currency === 'MYR' ? `RM ${p}` : `$${p}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Luno Malaysia Instant Buy vs. Exchange Limit Fee Comparison */}
        <div className="rounded-xl bg-[#EBF2FF]/70 dark:bg-[#1D63DC]/10 border border-blue-200/70 dark:border-[#1D63DC]/30 p-3.5 space-y-2 tabular-nums">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#12326B] dark:text-[#60A5FA]">
              <Sparkles className="w-3.5 h-3.5" />
              Luno Malaysia Fee Comparison
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              Save {formatDirectCurrency(feeSavingsVsInstant, currency)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="rounded-lg bg-white/80 dark:bg-[#0D1629] p-2 border border-slate-200/70 dark:border-[#1E2F4D]">
              <div className="text-slate-500 dark:text-slate-400">Instant (1.5%)</div>
              <div className="font-bold text-rose-600 dark:text-rose-400">
                {formatDirectCurrency(instantBuyFee, currency)}
              </div>
            </div>
            <div className="rounded-lg bg-white/80 dark:bg-[#0D1629] p-2 border border-slate-200/70 dark:border-[#1E2F4D]">
              <div className="text-slate-500 dark:text-slate-400">Taker (0.6%)</div>
              <div className="font-bold text-amber-600 dark:text-amber-400">
                {formatDirectCurrency(exchangeTakerFee, currency)}
              </div>
            </div>
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-500/15 p-2 border border-emerald-200 dark:border-emerald-500/30">
              <div className="text-emerald-700 dark:text-emerald-300 font-semibold">
                Maker (0.4%)
              </div>
              <div className="font-bold text-emerald-700 dark:text-emerald-300">
                {formatDirectCurrency(exchangeMakerFee, currency)}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Tranches Cards */}
        <div className="space-y-2.5">
          {tranches.map((t) => (
            <div
              key={t.name}
              className="luno-recessed p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {t.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.note} ({t.discountPct.toFixed(1)}% vs spot)
                </div>
              </div>
              <div className="text-left sm:text-right tabular-nums">
                <div className="text-xs font-bold text-[#1D63DC] dark:text-[#60A5FA]">
                  Limit @ {formatDirectCurrency(t.targetPrice, currency)}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  <strong>{formatDirectCurrency(t.alloc, currency)}</strong> →{' '}
                  <strong>
                    {t.units.toFixed(unitDecimals)} {coin.symbol}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Footer */}
      <div className="pt-3 border-t border-slate-100 dark:border-[#1E2F4D] space-y-2">
        <div className="flex flex-wrap items-center justify-between text-xs tabular-nums">
          <span className="text-slate-500 dark:text-slate-400">
            If all 3 limit orders fill:
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {totalUnits.toFixed(unitDecimals)} {coin.symbol} @ Avg{' '}
            {formatDirectCurrency(blendedEntry, currency)}
          </span>
        </div>
        <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Enable <strong>Post-Only</strong> on Exchange limit orders so your buy rests on
            the order book and qualifies for lower Maker fees (zero leverage, spot only).
          </span>
        </div>
      </div>
    </div>
  );
};

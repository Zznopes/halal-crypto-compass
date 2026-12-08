import React, { useEffect, useState } from 'react';
import { Layers, ShieldCheck } from 'lucide-react';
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
    currency === 'MYR' ? '150' : '50'
  );

  useEffect(() => {
    setBudgetInput(currency === 'MYR' ? '150' : '50');
  }, [currency]);

  const budget = Math.max(0, Number(budgetInput) || 0);
  const spot = convertUsdToCurrency(coin.priceUsd, currency, usdToMyr);
  const s1 = convertUsdToCurrency(coin.indicators.support1Usd, currency, usdToMyr);
  const s2 = convertUsdToCurrency(coin.indicators.support2Usd, currency, usdToMyr);

  // Build 3 disciplined Maker Limit prices strictly below spot
  const t1Price = spot * 0.98; // -2% below spot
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
      note: 'Aligned with 90-day support / -10% volatility wick catcher',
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

  const presets = currency === 'MYR' ? [100, 150, 300, 500, 1000] : [25, 50, 100, 250, 500];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Laddered Maker Limit Order Planner
              </h3>
              <ExplainTooltip termKey="makerLimit" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Replace impulsive market-buy FOMO with 3 calm, zero-leverage spot limit tranches
            </p>
          </div>
        </div>

        {/* Budget Input */}
        <div className="mb-4">
          <label
            htmlFor="limit-planner-budget"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Planned Spot Investment Amount ({currency === 'MYR' ? 'RM' : 'USD $'})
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
                className="w-full pl-10 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setBudgetInput(String(p))}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 tabular-nums transition-colors"
                >
                  {currency === 'MYR' ? `RM ${p}` : `$${p}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Tranches Table/Cards */}
        <div className="space-y-2.5">
          {tranches.map((t) => (
            <div
              key={t.name}
              className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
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
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  Limit @ {formatDirectCurrency(t.targetPrice, currency)}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  Allocate <strong>{formatDirectCurrency(t.alloc, currency)}</strong> →{' '}
                  <strong>
                    {t.units.toFixed(unitDecimals)} {coin.symbol}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary & Fee Education */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <div className="flex flex-wrap items-center justify-between text-xs tabular-nums">
          <span className="text-slate-600 dark:text-slate-400">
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
            <strong>Why Maker Limit Orders?</strong> Instant "Market Buy" buttons pay the
            highest spread and taker fees (0.40%–1.00%+). Resting Maker Limit orders add
            liquidity to regulated DAX order books—often qualifying for 0% or reduced
            Maker fees while forcing emotional patience.
          </span>
        </div>
      </div>
    </div>
  );
};

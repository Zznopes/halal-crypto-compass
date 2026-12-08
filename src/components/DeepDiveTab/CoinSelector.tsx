import React from 'react';
import { MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { SHARIAH_ALLOWLIST } from '../../config/shariahAllowlist';
import {
  formatDirectCurrency,
  formatSignedPct,
} from '../../utils/formatters';
import type { CoinAnalysis } from '../../types/market';

interface CoinSelectorProps {
  coin: CoinAnalysis;
}

export const CoinSelector: React.FC<CoinSelectorProps> = ({ coin }) => {
  const { selectedCoinId, selectCoinForDeepDive, currency } = useAppContext();

  const primaryPrice =
    currency === 'MYR'
      ? formatDirectCurrency(coin.priceMyr, 'MYR')
      : formatDirectCurrency(coin.priceUsd, 'USD');
  const secondaryPrice =
    currency === 'MYR'
      ? formatDirectCurrency(coin.priceUsd, 'USD')
      : formatDirectCurrency(coin.priceMyr, 'MYR');

  const changeBadges = [
    { label: '24h', val: coin.change24h },
    { label: '7d', val: coin.change7d },
    { label: '30d', val: coin.change30d },
    { label: '1y', val: coin.change1y },
  ];

  return (
    <div className="space-y-4">
      {/* Horizontal Pill Selector for 7 Shariah Coins */}
      <div
        role="tablist"
        aria-label="Select Shariah-compliant coin"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {SHARIAH_ALLOWLIST.map((item) => {
          const active = item.id === selectedCoinId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectCoinForDeepDive(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all shrink-0 ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600'
              }`}
            >
              <span>{item.symbol}</span>
              <span
                className={`text-[11px] font-normal hidden sm:inline ${
                  active ? 'text-emerald-100' : 'text-slate-400'
                }`}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hero Header Card */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {coin.name} ({coin.symbol})
              </h1>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {coin.tier}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" />
                {coin.shariahStatus}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end lg:items-end gap-3 sm:justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {primaryPrice}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Equivalent: {secondaryPrice}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
              {changeBadges.map((b) => {
                if (b.val === null || b.val === undefined) return null;
                const positive = b.val >= 0;
                return (
                  <span
                    key={b.label}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      positive
                        ? 'bg-emerald-50/80 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
                        : 'bg-rose-50/80 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60'
                    }`}
                  >
                    {b.label}: {formatSignedPct(b.val)}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Plain-English Verdict Box */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 p-4 flex items-start gap-3">
          <MessageSquareQuote className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
              What The Numbers Mean Right Now
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed tabular-nums">
              {coin.plainEnglishSummary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

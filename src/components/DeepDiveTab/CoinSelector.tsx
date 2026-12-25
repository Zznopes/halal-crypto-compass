import React from 'react';
import { MessageSquareQuote, Plus, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { SHARIAH_ALLOWLIST } from '../../config/shariahAllowlist';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';
import { CoinAvatar } from '../Layout/CoinAvatar';
import type { CoinAnalysis } from '../../types/market';

interface CoinSelectorProps {
  coin: CoinAnalysis;
}

export const CoinSelector: React.FC<CoinSelectorProps> = ({ coin }) => {
  const {
    selectedCoinId,
    selectCoinForDeepDive,
    openCoinWallet,
    currency,
  } = useAppContext();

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
      {/* Luno Pill Coin Switcher */}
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
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm border transition-all shrink-0 ${
                active
                  ? 'bg-[#1D63DC] text-white border-[#1D63DC] font-bold shadow-sm'
                  : 'luno-card text-slate-700 dark:text-slate-200 font-semibold hover:border-[#1D63DC]'
              }`}
            >
              <CoinAvatar coinId={item.id} size="xs" />
              <span>{item.symbol}</span>
              <span
                className={`text-[11px] hidden sm:inline ${
                  active ? 'text-blue-100 font-medium' : 'text-slate-400'
                }`}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hero Coin Detail Header */}
      <div className="luno-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <CoinAvatar coinId={coin.id} size="lg" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#12326B] dark:text-white">
                  {coin.name}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-[#0D1629] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#1E2F4D]">
                  {coin.symbol}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {coin.tier}
                </span>
                <span className="luno-pill-emerald px-2.5 py-0.5 text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {coin.shariahStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="sm:text-right">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {primaryPrice}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                ≈ {secondaryPrice}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openCoinWallet(coin.id)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm luno-btn-primary shrink-0"
            >
              <Plus className="w-4 h-4" />
              Log {coin.symbol} Buy
            </button>
          </div>
        </div>

        {/* Performance Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 tabular-nums">
          {changeBadges.map((b) => {
            if (b.val === null || b.val === undefined) return null;
            const positive = b.val >= 0;
            return (
              <span
                key={b.label}
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  positive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                    : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
                }`}
              >
                {b.label}: {formatSignedPct(b.val)}
              </span>
            );
          })}
        </div>

        {/* Plain-English Summary Callout */}
        <div className="rounded-xl bg-[#EBF2FF]/70 dark:bg-[#1D63DC]/10 border border-blue-200/70 dark:border-[#1D63DC]/30 p-4 flex items-start gap-3">
          <MessageSquareQuote className="w-5 h-5 text-[#1D63DC] dark:text-[#60A5FA] shrink-0 mt-0.5" />
          <div>
            <p className="luno-kicker mb-1">What The Numbers Mean Right Now</p>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed tabular-nums">
              {coin.plainEnglishSummary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

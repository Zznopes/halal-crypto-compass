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
      {/* NVIDIA Program Selector Strip for 7 Shariah Coins */}
      <div
        role="tablist"
        aria-label="Select Shariah-compliant coin"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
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
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs sm:text-sm border transition-colors shrink-0 ${
                active
                  ? 'bg-[#76B900] text-[#0B0B0B] border-[#76B900] font-bold'
                  : 'nv-panel text-slate-700 dark:text-[#D4D4D4] font-semibold hover:border-[#76B900] dark:hover:border-[#76B900]'
              }`}
            >
              <span className="font-mono">{item.symbol}</span>
              <span
                className={`text-[11px] font-normal hidden sm:inline ${
                  active ? 'text-[#0B0B0B]/80 font-medium' : 'text-slate-500 dark:text-[#8E8E8E]'
                }`}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hero Telemetry Card */}
      <div className="nv-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-[#F2F2F2]">
                {coin.name} ({coin.symbol})
              </h1>
              <span className="px-2.5 py-0.5 rounded-sm text-xs font-mono font-semibold bg-slate-100 dark:bg-[#181818] text-slate-700 dark:text-[#C5C5C5] border border-slate-200 dark:border-[#333333]">
                {coin.tier}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-[11px] font-mono font-bold uppercase tracking-wider bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40">
                <ShieldCheck className="w-3.5 h-3.5" />
                {coin.shariahStatus}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end lg:items-end gap-3 sm:justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                {primaryPrice}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-[#8E8E8E] tabular-nums">
                Equivalent: {secondaryPrice}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums">
              {changeBadges.map((b) => {
                if (b.val === null || b.val === undefined) return null;
                const positive = b.val >= 0;
                return (
                  <span
                    key={b.label}
                    className={`px-2.5 py-1 rounded-sm text-xs font-bold border ${
                      positive
                        ? 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border-[#76B900]/40'
                        : 'bg-rose-500/15 text-rose-700 dark:text-[#FF5555] border-rose-500/40'
                    }`}
                  >
                    {b.label}: {formatSignedPct(b.val)}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Plain-English Diagnostic Box */}
        <div className="nv-recessed border-l-[3px] border-l-[#76B900] p-4 flex items-start gap-3">
          <MessageSquareQuote className="w-5 h-5 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
          <div>
            <p className="nv-kicker mb-1">
              What The Numbers Mean Right Now
            </p>
            <p className="text-sm text-slate-700 dark:text-[#D4D4D4] leading-relaxed tabular-nums">
              {coin.plainEnglishSummary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

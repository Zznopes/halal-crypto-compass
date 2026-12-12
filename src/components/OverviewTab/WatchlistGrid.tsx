import React from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import {
  formatDirectCurrency,
  formatSignedPct,
} from '../../utils/formatters';
import { ExplainTooltip } from '../Layout/ExplainTooltip';
import type { CoinAnalysis } from '../../types/market';

function getDcaScoreColors(score: number) {
  if (score >= 55) {
    return {
      bar: 'bg-[#76B900]',
      badge:
        'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border-[#76B900]/40',
    };
  }
  if (score >= 35) {
    return {
      bar: 'bg-amber-500',
      badge:
        'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40',
    };
  }
  return {
    bar: 'bg-rose-500',
    badge:
      'bg-rose-500/15 text-rose-700 dark:text-[#FF5555] border-rose-500/40',
  };
}

function getRsiPillClass(rsi: number) {
  if (rsi < 45) {
    return 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/30';
  }
  if (rsi <= 65) {
    return 'bg-slate-200/80 dark:bg-[#181818] text-slate-700 dark:text-[#C5C5C5] border border-slate-300 dark:border-[#303030]';
  }
  return 'bg-rose-500/15 text-rose-700 dark:text-[#FF5555] border border-rose-500/30';
}

export const WatchlistGrid: React.FC = () => {
  const { snapshot, currency, selectCoinForDeepDive } = useAppContext();
  if (!snapshot) return null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#F2F2F2]">
            Verified Shariah Watchlist (7 Digital Assets)
          </h2>
          <ExplainTooltip termKey="dcaScore" />
        </div>
        <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
          Select any asset tile to inspect its 90-day chart & Maker Limit Planner
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {snapshot.coins.map((coin: CoinAnalysis) => {
          const displayPrice =
            currency === 'MYR'
              ? formatDirectCurrency(coin.priceMyr, 'MYR')
              : formatDirectCurrency(coin.priceUsd, 'USD');
          const secondaryPrice =
            currency === 'MYR'
              ? formatDirectCurrency(coin.priceUsd, 'USD')
              : formatDirectCurrency(coin.priceMyr, 'MYR');

          const scoreColors = getDcaScoreColors(coin.dcaScore.total);

          return (
            <div
              key={coin.id}
              role="button"
              tabIndex={0}
              onClick={() => selectCoinForDeepDive(coin.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectCoinForDeepDive(coin.id);
                }
              }}
              className="group relative text-left nv-panel hover:border-[#76B900] dark:hover:border-[#76B900] dark:hover:bg-[#2A2A2A] p-4 sm:p-5 transition-colors cursor-pointer flex flex-col justify-between"
            >
              {/* Top subtle hover bar */}
              <span
                aria-hidden="true"
                className="absolute top-0 inset-x-0 h-[2px] bg-[#76B900] opacity-0 group-hover:opacity-100 transition-opacity"
              />

              <div>
                {/* Header: Name + Halal Verified Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-slate-900 dark:text-[#F2F2F2]">
                        {coin.name}
                      </span>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-[#181818] text-slate-700 dark:text-[#D4D4D4] border border-slate-200 dark:border-[#333333]">
                        {coin.symbol}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-[#8E8E8E] mt-0.5">
                      {coin.tier}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold uppercase tracking-wider bg-[#76B900]/10 text-[#4D7C0F] dark:text-[#8CE000] border border-[#76B900]/40 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Halal Verified
                  </span>
                </div>

                {/* Price & 24h / 7d changes */}
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <div>
                    <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                      {displayPrice}
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-[#8E8E8E] tabular-nums">
                      {secondaryPrice}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 font-mono tabular-nums">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-sm ${
                        coin.change24h >= 0
                          ? 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000]'
                          : 'bg-rose-500/15 text-rose-600 dark:text-[#FF5555]'
                      }`}
                    >
                      24h: {formatSignedPct(coin.change24h)}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        coin.change7d >= 0
                          ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                          : 'text-rose-600 dark:text-[#FF5555]'
                      }`}
                    >
                      7d: {formatSignedPct(coin.change7d)}
                    </span>
                  </div>
                </div>

                {/* RSI & Trend Regime Chips */}
                <div className="flex flex-wrap items-center gap-1.5 mb-4">
                  <span
                    className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-sm tabular-nums ${getRsiPillClass(
                      coin.indicators.rsi14
                    )}`}
                  >
                    RSI-14: {coin.indicators.rsi14.toFixed(1)}
                  </span>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-[#181818] text-slate-700 dark:text-[#C5C5C5] border border-slate-200 dark:border-[#2E2E2E]">
                    {coin.indicators.trendRegime}
                  </span>
                </div>
              </div>

              {/* DCA Zone Score Meter */}
              <div className="pt-3 border-t border-slate-200 dark:border-[#303030]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-600 dark:text-[#9A9A9A]">
                    DCA Zone Score
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold border tabular-nums ${scoreColors.badge}`}
                  >
                    {coin.dcaScore.total}/100 • {coin.dcaScore.zone.replace(' Zone', '')}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-[#161616] overflow-hidden">
                  <div
                    className={`h-full transition-all ${scoreColors.bar}`}
                    style={{ width: `${coin.dcaScore.total}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-end text-[11px] font-mono font-bold uppercase tracking-wider text-[#4D7C0F] dark:text-[#76B900] group-hover:translate-x-0.5 transition-transform">
                  <span>Open Deep-Dive</span>
                  <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

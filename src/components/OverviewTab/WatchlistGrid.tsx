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
  if (score >= 75) {
    return {
      bar: 'bg-emerald-600',
      badge:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    };
  }
  if (score >= 55) {
    return {
      bar: 'bg-emerald-500',
      badge:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    };
  }
  if (score >= 35) {
    return {
      bar: 'bg-amber-500',
      badge:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    };
  }
  return {
    bar: 'bg-rose-500',
    badge:
      'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  };
}

function getRsiPillClass(rsi: number) {
  if (rsi < 45) {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';
  }
  if (rsi <= 65) {
    return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  }
  return 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300';
}

export const WatchlistGrid: React.FC = () => {
  const { snapshot, currency, selectCoinForDeepDive } = useAppContext();
  if (!snapshot) return null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Verified Shariah Watchlist (7 Digital Assets)
          </h2>
          <ExplainTooltip termKey="dcaScore" />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Click any coin card to open its full 90-day chart & Maker Limit Planner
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
              className="group text-left rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                {/* Header: Name + Halal Verified Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-slate-900 dark:text-white">
                        {coin.name}
                      </span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {coin.symbol}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {coin.tier}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Halal Verified
                  </span>
                </div>

                {/* Price & 24h / 7d changes */}
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {displayPrice}
                    </div>
                    <div className="text-xs text-slate-400 tabular-nums">
                      {secondaryPrice}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 tabular-nums">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                        coin.change24h >= 0
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      24h: {formatSignedPct(coin.change24h)}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        coin.change7d >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      7d: {formatSignedPct(coin.change7d)}
                    </span>
                  </div>
                </div>

                {/* RSI & Trend Regime Pills */}
                <div className="flex flex-wrap items-center gap-1.5 mb-4">
                  <span
                    className={`text-[11px] font-semibold px-2 py-1 rounded-md tabular-nums ${getRsiPillClass(
                      coin.indicators.rsi14
                    )}`}
                  >
                    RSI-14: {coin.indicators.rsi14.toFixed(1)}
                  </span>
                  <span className="text-[11px] font-medium px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300">
                    {coin.indicators.trendRegime}
                  </span>
                </div>
              </div>

              {/* DCA Zone Score Meter */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-600 dark:text-slate-400">
                    DCA Zone Score
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border tabular-nums ${scoreColors.badge}`}
                    >
                      {coin.dcaScore.total}/100 • {coin.dcaScore.zone.replace(' Zone', '')}
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${scoreColors.bar}`}
                    style={{ width: `${coin.dcaScore.total}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-end text-xs font-semibold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Deep-Dive Analysis</span>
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

import React from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';
import { ExplainTooltip } from '../Layout/ExplainTooltip';
import { CoinAvatar } from '../Layout/CoinAvatar';
import type { CoinAnalysis } from '../../types/market';

function getDcaScoreColors(score: number) {
  if (score >= 55) {
    return {
      bar: 'bg-emerald-500',
      badge:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    };
  }
  if (score >= 35) {
    return {
      bar: 'bg-amber-500',
      badge:
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    };
  }
  return {
    bar: 'bg-rose-500',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  };
}

export const WatchlistGrid: React.FC = () => {
  const { snapshot, currency, selectCoinForDeepDive } = useAppContext();
  if (!snapshot) return null;

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#12326B] dark:text-white">
            Verified Shariah Watchlist
          </h2>
          <ExplainTooltip termKey="dcaScore" />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tap any coin to inspect its 90-day chart & Maker Limit Planner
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
          const isPositive24h = coin.change24h >= 0;
          const sparkPoints = (coin.history90d || [])
            .slice(-30)
            .map((pt) => ({ v: pt.priceUsd }));
          const sparkStroke = isPositive24h ? '#10B981' : '#F43F5E';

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
              className="group text-left luno-card hover:border-[#1D63DC] dark:hover:border-[#3B82F6] hover:shadow-md p-4 sm:p-5 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                {/* Header: Avatar + Name + SAC Pill */}
                <div className="flex items-start justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <CoinAvatar coinId={coin.id} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[15px] font-bold text-slate-900 dark:text-white truncate">
                          {coin.name}
                        </span>
                        <span className="text-xs font-semibold text-slate-400 dark:text-slate-400">
                          {coin.symbol}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {coin.tier}
                      </p>
                    </div>
                  </div>

                  <span className="luno-pill-emerald px-2 py-0.5 text-[10px] shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    SAC Halal
                  </span>
                </div>

                {/* Price + 30-day Mini Sparkline + 24h Change */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="min-w-0">
                    <div className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      {displayPrice}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {secondaryPrice}
                    </div>
                  </div>

                  {sparkPoints.length >= 2 && (
                    <div className="w-16 h-9 shrink-0" aria-hidden="true">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={sparkPoints}>
                          <YAxis domain={['dataMin', 'dataMax']} hide />
                          <Line
                            type="monotone"
                            dataKey="v"
                            stroke={sparkStroke}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  <div className="flex flex-col items-end gap-0.5 shrink-0 tabular-nums">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isPositive24h
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                      }`}
                    >
                      {formatSignedPct(coin.change24h)}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400 dark:text-slate-400">
                      7d: {formatSignedPct(coin.change7d, 1)}
                    </span>
                  </div>
                </div>

                {/* RSI & Trend Chips */}
                <div className="flex flex-wrap items-center gap-1.5 mb-4">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#1E2F4D] tabular-nums">
                    RSI {coin.indicators.rsi14.toFixed(1)}
                  </span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F4F6F9] dark:bg-[#0D1629] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#1E2F4D] truncate max-w-full">
                    {coin.indicators.trendRegime}
                  </span>
                </div>
              </div>

              {/* DCA Zone Score Meter */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#1E2F4D]">
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    DCA Score
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border tabular-nums whitespace-nowrap ${scoreColors.badge}`}
                  >
                    {coin.dcaScore.total}/100 •{' '}
                    {coin.dcaScore.zone
                      .replace(' Zone', '')
                      .replace('Accumulation', 'Accum.')}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-[#0D1629] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${scoreColors.bar}`}
                    style={{ width: `${coin.dcaScore.total}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-end text-xs font-semibold text-[#1D63DC] dark:text-[#60A5FA] group-hover:translate-x-0.5 transition-transform">
                  <span>View Chart & Limit Plan</span>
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

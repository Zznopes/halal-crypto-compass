import React from 'react';
import type { CoinAnalysis } from '../../types/market';
import { ExplainTooltip } from '../Layout/ExplainTooltip';

interface DcaScoreCardProps {
  coin: CoinAnalysis;
}

export const DcaScoreCard: React.FC<DcaScoreCardProps> = ({ coin }) => {
  const { total, zone, breakdown } = coin.dcaScore;

  const components = [
    {
      label: 'A. RSI-14 Value Score',
      pts: breakdown.rsiPts,
      max: 30,
      desc: `Current RSI is ${coin.indicators.rsi14.toFixed(1)} (30 pts at RSI ≤ 25; 0 pts at RSI ≥ 75)`,
    },
    {
      label: 'B. Distance From 200-Day SMA',
      pts: breakdown.sma200Pts,
      max: 25,
      desc: 'Rewards discounts near or below the 200-day institutional trend line',
    },
    {
      label: 'C. Contrarian Market Sentiment',
      pts: breakdown.sentimentPts,
      max: 25,
      desc: '(100 − Fear & Greed Index) × 0.25 — higher value during crowd fear',
    },
    {
      label: 'D. All-Time High Drawdown Cushion',
      pts: breakdown.drawdownPts,
      max: 20,
      desc: `Current ATH drawdown is ${coin.athDrawdownPct.toFixed(1)}% (Graham Margin of Safety)`,
    },
  ];

  const badgeTone =
    total >= 55
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
      : total >= 35
      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
      : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';

  return (
    <div className="luno-card p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center">
              <h3 className="text-base font-bold text-[#12326B] dark:text-white">
                Shariah DCA Zone Score
              </h3>
              <ExplainTooltip termKey="dcaScore" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              100% transparent rule-based scoring — zero black-box predictions
            </p>
          </div>

          <div className="text-right">
            <div className="text-2xl font-extrabold text-[#12326B] dark:text-white tabular-nums">
              {total}{' '}
              <span className="text-sm font-medium text-slate-400">/ 100</span>
            </div>
            <span
              className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeTone}`}
            >
              {zone}
            </span>
          </div>
        </div>

        <div className="space-y-3.5">
          {components.map((comp) => {
            const pct = Math.min(100, Math.max(0, (comp.pts / comp.max) * 100));
            return (
              <div key={comp.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {comp.label}
                  </span>
                  <span className="font-bold text-[#1D63DC] dark:text-[#60A5FA] tabular-nums">
                    {comp.pts} / {comp.max} pts
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-[#0D1629] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1D63DC] to-emerald-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {comp.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1E2F4D] text-[11px] text-slate-500 dark:text-slate-400">
        <strong className="text-slate-700 dark:text-slate-200">Zone Guide:</strong>{' '}
        75–100 Strong Accumulation • 55–74 Steady DCA • 35–54 Neutral / Hold • 0–34
        Overheated / Caution
      </div>
    </div>
  );
};

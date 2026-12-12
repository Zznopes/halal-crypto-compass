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
      ? 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border-[#76B900]/40'
      : total >= 35
      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
      : 'bg-rose-500/15 text-rose-700 dark:text-[#FF5555] border-rose-500/40';

  return (
    <div className="nv-panel p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center">
              <h3 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
                Transparent Shariah DCA Zone Score
              </h3>
              <ExplainTooltip termKey="dcaScore" />
            </div>
            <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
              100% rule-based educational breakdown — zero black-box predictions
            </p>
          </div>

          <div className="text-right">
            <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
              {total}{' '}
              <span className="text-sm font-medium text-slate-400 dark:text-[#7A7A7A]">
                / 100
              </span>
            </div>
            <span
              className={`inline-block mt-1 px-2.5 py-0.5 rounded-sm text-[11px] font-mono font-bold border ${badgeTone}`}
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
                  <span className="font-semibold text-slate-800 dark:text-[#E5E5E5]">
                    {comp.label}
                  </span>
                  <span className="font-mono font-bold text-[#4D7C0F] dark:text-[#8CE000] tabular-nums">
                    {comp.pts} / {comp.max} pts
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-[#181818] overflow-hidden">
                  <div
                    className="h-full bg-[#76B900] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E8E] mt-0.5">
                  {comp.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-[#303030] text-[11px] text-slate-500 dark:text-[#8E8E8E]">
        <strong className="text-slate-700 dark:text-[#C5C5C5]">Zone Guide:</strong>{' '}
        75–100 Strong Accumulation • 55–74 Steady DCA • 35–54 Neutral / Hold • 0–34
        Overheated / Caution
      </div>
    </div>
  );
};

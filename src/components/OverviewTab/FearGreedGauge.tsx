import React from 'react';
import { Quote } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { useAppContext } from '../../context/AppContext';
import { ExplainTooltip } from '../Layout/ExplainTooltip';

function getSentimentColor(val: number): {
  stroke: string;
  badgeClass: string;
} {
  if (val <= 25) {
    return {
      stroke: '#059669', // Contrarian high value (Emerald)
      badgeClass:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    };
  }
  if (val <= 45) {
    return {
      stroke: '#10B981',
      badgeClass:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    };
  }
  if (val <= 55) {
    return {
      stroke: '#F59E0B',
      badgeClass:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    };
  }
  if (val <= 75) {
    return {
      stroke: '#F97316',
      badgeClass:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    };
  }
  return {
    stroke: '#E11D48', // Extreme Greed caution (Rose)
    badgeClass:
      'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  };
}

export const FearGreedGauge: React.FC = () => {
  const { snapshot } = useAppContext();
  if (!snapshot) return null;

  const { fearGreedValue, fearGreedLabel, sevenDayTrend, buffettLens } =
    snapshot.marketSentiment;
  const clamped = Math.max(0, Math.min(100, fearGreedValue));
  const { stroke, badgeClass } = getSentimentColor(clamped);

  // Semi-circle SVG arc math (radius 72, center 90,90)
  const radius = 72;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const sparkData = sevenDayTrend.map((v, idx) => ({
    day: `Day ${idx + 1}`,
    value: v,
  }));

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Market Sentiment (Fear & Greed)
            </h2>
            <ExplainTooltip termKey="fearGreed" />
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass}`}
          >
            {fearGreedLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          {/* Semi-Circle Gauge */}
          <div className="flex flex-col items-center">
            <div className="relative w-44 h-24">
              <svg viewBox="0 0 180 100" className="w-full h-full overflow-visible">
                {/* Track */}
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Active Value Arc */}
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke={stroke}
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-x-0 bottom-0 text-center">
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums leading-none">
                  {clamped}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  out of 100
                </div>
              </div>
            </div>
            <div className="flex justify-between w-44 text-[10px] font-medium text-slate-400 mt-1">
              <span>0 Fear (Value)</span>
              <span>100 Greed (Risk)</span>
            </div>
          </div>

          {/* 7-Day Sparkline */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                7-Day Emotion Trend
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {sevenDayTrend[0]} → {clamped}
              </span>
            </div>
            <div className="h-14 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sparkData}>
                  <YAxis domain={[0, 100]} hide />
                  <Tooltip
                    formatter={(value: number) => [`${value}/100`, 'Fear & Greed']}
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={stroke}
                    strokeWidth={2.5}
                    dot={{ r: 2.5, fill: stroke }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Buffett Contrarian Lens */}
      <div className="mt-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 p-3.5 flex items-start gap-2.5">
        <Quote className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
          <strong className="text-emerald-800 dark:text-emerald-300">
            Warren Buffett Contrarian Lens:
          </strong>{' '}
          {buffettLens}
        </p>
      </div>
    </div>
  );
};

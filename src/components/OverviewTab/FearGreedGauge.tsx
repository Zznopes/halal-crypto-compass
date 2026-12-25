import React from 'react';
import { Quote } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { useAppContext } from '../../context/AppContext';
import { ExplainTooltip } from '../Layout/ExplainTooltip';

function getSentimentColor(val: number): {
  stroke: string;
  badgeClass: string;
} {
  if (val <= 45) {
    return {
      stroke: '#059669',
      badgeClass:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    };
  }
  if (val <= 55) {
    return {
      stroke: '#F59E0B',
      badgeClass:
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    };
  }
  if (val <= 75) {
    return {
      stroke: '#F97316',
      badgeClass:
        'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
    };
  }
  return {
    stroke: '#E11D48',
    badgeClass:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  };
}

export const FearGreedGauge: React.FC = () => {
  const { snapshot, theme } = useAppContext();
  if (!snapshot) return null;

  const { fearGreedValue, fearGreedLabel, sevenDayTrend, buffettLens } =
    snapshot.marketSentiment;
  const clamped = Math.max(0, Math.min(100, fearGreedValue));
  const { stroke, badgeClass } = getSentimentColor(clamped);

  const radius = 72;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const sparkData = sevenDayTrend.map((v, idx) => ({
    day: `Day ${idx + 1}`,
    value: v,
  }));

  return (
    <div className="luno-card p-5 sm:p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Market Sentiment
            </h2>
            <ExplainTooltip termKey="fearGreed" />
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeClass}`}
          >
            {fearGreedLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          {/* Semi-Circle Gauge */}
          <div className="flex flex-col items-center">
            <div className="relative w-44 h-24">
              <svg viewBox="0 0 180 100" className="w-full h-full overflow-visible">
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-[#1E2F4D]"
                  strokeWidth="13"
                  strokeLinecap="round"
                />
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke={stroke}
                  strokeWidth="13"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-x-0 bottom-0 text-center">
                <div className="text-3xl font-extrabold text-[#12326B] dark:text-white tabular-nums leading-none">
                  {clamped}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  out of 100
                </div>
              </div>
            </div>
            <div className="flex justify-between w-44 text-[10px] font-semibold text-slate-400 dark:text-slate-400 mt-1.5">
              <span>Fear</span>
              <span>Greed</span>
            </div>
          </div>

          {/* 7-Day Trend Sparkline */}
          <div className="luno-recessed p-3.5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                7-Day Trend
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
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
                      backgroundColor: theme === 'dark' ? '#162440' : '#ffffff',
                      borderColor: theme === 'dark' ? '#263B63' : '#e2e8f0',
                      color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
                      fontSize: '12px',
                      borderRadius: '10px',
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
      <div className="mt-4 rounded-xl bg-[#EBF2FF]/70 dark:bg-[#1D63DC]/10 border border-blue-200/70 dark:border-[#1D63DC]/30 p-3.5 flex items-start gap-2.5">
        <Quote className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA] shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
          <strong className="text-[#12326B] dark:text-[#60A5FA]">
            Buffett Contrarian Lens:
          </strong>{' '}
          {buffettLens}
        </p>
      </div>
    </div>
  );
};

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
      stroke: '#76B900',
      badgeClass:
        'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border-[#76B900]/40',
    };
  }
  if (val <= 45) {
    return {
      stroke: '#8CE000',
      badgeClass:
        'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border-[#76B900]/40',
    };
  }
  if (val <= 55) {
    return {
      stroke: '#F59E0B',
      badgeClass:
        'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40',
    };
  }
  if (val <= 75) {
    return {
      stroke: '#F97316',
      badgeClass:
        'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40',
    };
  }
  return {
    stroke: '#EF4444',
    badgeClass:
      'bg-rose-500/15 text-rose-700 dark:text-[#FF5555] border-rose-500/40',
  };
}

export const FearGreedGauge: React.FC = () => {
  const { snapshot, theme } = useAppContext();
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
    <div className="nv-panel p-5 sm:p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center">
            <h2 className="text-sm font-bold text-slate-900 dark:text-[#F2F2F2]">
              Market Sentiment (Fear & Greed)
            </h2>
            <ExplainTooltip termKey="fearGreed" />
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-sm text-[11px] font-mono font-bold uppercase tracking-wider border ${badgeClass}`}
          >
            {fearGreedLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          {/* Semi-Circle Telemetry Gauge */}
          <div className="flex flex-col items-center">
            <div className="relative w-44 h-24">
              <svg viewBox="0 0 180 100" className="w-full h-full overflow-visible">
                {/* Track */}
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-[#333333]"
                  strokeWidth="12"
                  strokeLinecap="butt"
                />
                {/* Active Value Arc */}
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke={stroke}
                  strokeWidth="12"
                  strokeLinecap="butt"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute inset-x-0 bottom-0 text-center">
                <div className="text-3xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums leading-none">
                  {clamped}
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E8E] mt-0.5">
                  / 100 INDEX
                </div>
              </div>
            </div>
            <div className="flex justify-between w-44 text-[10px] font-mono font-medium text-slate-500 dark:text-[#8A8A8A] mt-1">
              <span>0 FEAR</span>
              <span>100 GREED</span>
            </div>
          </div>

          {/* 7-Day Sparkline */}
          <div className="nv-recessed p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-600 dark:text-[#C5C5C5]">
                7-Day Trend
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E8E] tabular-nums">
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
                      backgroundColor: theme === 'dark' ? '#141414' : '#ffffff',
                      borderColor: theme === 'dark' ? '#3C3C3C' : '#cbd5e1',
                      color: theme === 'dark' ? '#F2F2F2' : '#0f172a',
                      fontSize: '12px',
                      borderRadius: '4px',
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
      <div className="mt-4 nv-recessed border-l-[3px] border-l-[#76B900] p-3.5 flex items-start gap-2.5">
        <Quote className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-slate-700 dark:text-[#D4D4D4]">
          <strong className="text-[#4D7C0F] dark:text-[#8CE000]">
            Warren Buffett Contrarian Lens:
          </strong>{' '}
          {buffettLens}
        </p>
      </div>
    </div>
  );
};

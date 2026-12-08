import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency } from '../../utils/formatters';

const SCENARIOS = [
  { id: 'conservative', label: 'Conservative (8% / yr)', rate: 0.08 },
  { id: 'moderate', label: 'Moderate (15% / yr)', rate: 0.15 },
  { id: 'growth', label: 'Historical Growth (25% / yr)', rate: 0.25 },
] as const;

export const DcaSimulator: React.FC = () => {
  const { currency, theme } = useAppContext();

  const minMonthly = currency === 'MYR' ? 50 : 10;
  const maxMonthly = currency === 'MYR' ? 5000 : 1000;
  const stepMonthly = currency === 'MYR' ? 50 : 10;

  const [monthlyAmount, setMonthlyAmount] = useState<number>(
    currency === 'MYR' ? 250 : 100
  );
  const [years, setYears] = useState<number>(8);
  const [annualRate, setAnnualRate] = useState<number>(0.15);

  useEffect(() => {
    setMonthlyAmount(currency === 'MYR' ? 250 : 100);
  }, [currency]);

  const { chartData, totalContributed, finalValue, totalGrowth } = useMemo(() => {
    const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;
    const points: { year: string; contributed: number; projected: number }[] = [
      { year: 'Yr 0', contributed: 0, projected: 0 },
    ];

    let balance = 0;
    let contributed = 0;

    for (let y = 1; y <= years; y += 1) {
      for (let m = 1; m <= 12; m += 1) {
        balance = (balance + monthlyAmount) * (1 + monthlyRate);
        contributed += monthlyAmount;
      }
      points.push({
        year: `Yr ${y}`,
        contributed: Math.round(contributed),
        projected: Math.round(balance),
      });
    }

    const finalProjected = Math.round(balance);
    const finalContributed = Math.round(contributed);
    return {
      chartData: points,
      totalContributed: finalContributed,
      finalValue: finalProjected,
      totalGrowth: Math.max(0, finalProjected - finalContributed),
    };
  }, [monthlyAmount, years, annualRate]);

  const gridColor = theme === 'dark' ? '#1f2937' : '#e2e8f0';
  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-emerald-200 dark:border-emerald-800/60 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            Interactive Tool 1 • DCA & Compounding Simulator
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Visualize Long-Term Monthly Dollar-Cost Averaging ({currency})
          </h4>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex justify-between text-xs font-semibold mb-2">
            <label htmlFor="dca-monthly-slider" className="text-slate-600 dark:text-slate-300">
              Monthly Contribution
            </label>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
              {formatDirectCurrency(monthlyAmount, currency)} / month
            </span>
          </div>
          <input
            id="dca-monthly-slider"
            type="range"
            min={minMonthly}
            max={maxMonthly}
            step={stepMonthly}
            value={monthlyAmount}
            onChange={(e) => setMonthlyAmount(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
            <span>{formatDirectCurrency(minMonthly, currency)}</span>
            <span>{formatDirectCurrency(maxMonthly, currency)}</span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex justify-between text-xs font-semibold mb-2">
            <label htmlFor="dca-years-slider" className="text-slate-600 dark:text-slate-300">
              Investment Horizon
            </label>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
              {years} {years === 1 ? 'Year' : 'Years'} ({years * 12} months)
            </span>
          </div>
          <input
            id="dca-years-slider"
            type="range"
            min={1}
            max={15}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
            <span>1 Year</span>
            <span>15 Years</span>
          </div>
        </div>
      </div>

      {/* Annualized Return Scenario Pills */}
      <div>
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Illustrative Annualized Return Scenario
        </span>
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((sc) => {
            const active = annualRate === sc.rate;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setAnnualRate(sc.rate)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-400'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Total Principal Contributed
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
            {formatDirectCurrency(totalContributed, currency)}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Estimated Compounding Growth
          </div>
          <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
            +{formatDirectCurrency(totalGrowth, currency)}
          </div>
        </div>

        <div className="rounded-xl bg-emerald-600 text-white p-3.5 shadow-sm">
          <div className="text-[11px] text-emerald-100">
            Projected Portfolio Value
          </div>
          <div className="text-lg font-extrabold mt-0.5">
            {formatDirectCurrency(finalValue, currency)}
          </div>
        </div>
      </div>

      {/* Area Chart */}
      <div className="h-64 w-full rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="year" stroke={axisColor} tick={{ fontSize: 11 }} />
            <YAxis
              stroke={axisColor}
              tick={{ fontSize: 11 }}
              width={72}
              tickFormatter={(v: number) =>
                formatDirectCurrency(v, currency, { compact: v >= 10000 })
              }
            />
            <Tooltip
              formatter={(val: number, name: string) => [
                formatDirectCurrency(Number(val), currency),
                name,
              ]}
              contentStyle={{
                backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                borderColor: theme === 'dark' ? '#334155' : '#cbd5e1',
                borderRadius: '10px',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="projected"
              name="Projected Portfolio Value"
              stroke="#059669"
              strokeWidth={2.5}
              fill="url(#projGrad)"
            />
            <Area
              type="monotone"
              dataKey="contributed"
              name="Total Money Contributed"
              stroke="#64748b"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="none"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        <strong>Volatility Disclaimer:</strong> Real cryptocurrency returns never follow a
        smooth straight line—markets experience sharp multi-year drawdowns and expansions,
        and future returns are never guaranteed. This simulator illustrates mathematical
        compounding discipline over full multi-year cycles.
      </p>
    </div>
  );
};

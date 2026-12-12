import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ShieldAlert } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency } from '../../utils/formatters';

export const DrawdownCalc: React.FC = () => {
  const { currency, theme } = useAppContext();
  const [dropPct, setDropPct] = useState<number>(50);

  const requiredRecoveryPct = useMemo(() => {
    const dropDecimal = Math.min(0.95, Math.max(0.05, dropPct / 100));
    return (1 / (1 - dropDecimal) - 1) * 100;
  }, [dropPct]);

  const startingCapital = 10000;
  const remainingCapital = startingCapital * (1 - dropPct / 100);

  const chartData = useMemo(() => {
    const benchmarks = [10, 25, 50, 75, 90];
    const set = Array.from(new Set([...benchmarks, dropPct])).sort((a, b) => a - b);
    return set.map((loss) => {
      const gainReq = (1 / (1 - loss / 100) - 1) * 100;
      return {
        label: `-${loss}%`,
        loss,
        recoveryRequired: Number(gainReq.toFixed(1)),
        isSelected: loss === dropPct,
      };
    });
  }, [dropPct]);

  const gridColor = theme === 'dark' ? '#2C2C2C' : '#e2e8f0';
  const axisColor = theme === 'dark' ? '#8A8A8A' : '#64748b';

  return (
    <div className="nv-recessed border-amber-500/40 p-5 sm:p-6 space-y-5">
      <div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
          <ShieldAlert className="w-4 h-4" />
          Interactive Tool 2 • Buffett’s Rule No. 1 Drawdown Recovery Calculator
        </div>
        <h4 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
          Why Avoiding Catastrophic Loss Matters More Than Chasing Jackpots
        </h4>
      </div>

      {/* Slider */}
      <div className="nv-panel p-4">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <label htmlFor="drawdown-slider" className="text-slate-700 dark:text-[#D4D4D4]">
            Simulated Portfolio Drop Percentage
          </label>
          <span className="text-base font-extrabold font-mono text-rose-600 dark:text-[#FF5555] tabular-nums">
            -{dropPct}% Loss
          </span>
        </div>
        <input
          id="drawdown-slider"
          type="range"
          min={5}
          max={95}
          step={5}
          value={dropPct}
          onChange={(e) => setDropPct(Number(e.target.value))}
          className="w-full accent-rose-600 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-slate-400 dark:text-[#7A7A7A] mt-1 tabular-nums">
          <span>-5% Mild Dip</span>
          <span>-50% Bear Crash</span>
          <span>-95% Altcoin Wipeout</span>
        </div>
      </div>

      {/* Output Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono tabular-nums">
        <div className="nv-panel p-3.5">
          <div className="text-[11px] font-sans text-slate-500 dark:text-[#8E8E8E]">
            If {formatDirectCurrency(startingCapital, currency)} Drops -{dropPct}%
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-[#F2F2F2] mt-0.5">
            {formatDirectCurrency(remainingCapital, currency)} Left
          </div>
        </div>

        <div className="rounded bg-rose-500/10 border border-rose-500/40 p-3.5 sm:col-span-2">
          <div className="text-[11px] font-sans font-semibold text-rose-700 dark:text-[#FF7B7B]">
            Exact Gain Required Just to Break Even
          </div>
          <div className="text-2xl font-extrabold text-rose-600 dark:text-[#FF5555] mt-0.5">
            +{requiredRecoveryPct.toFixed(1)}% Gain Required
          </div>
          <p className="text-[11px] text-slate-600 dark:text-[#C5C5C5] mt-0.5">
            Formula: <code>(1 / (1 − {(dropPct / 100).toFixed(2)})) − 1</code>
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="h-56 w-full nv-panel p-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" stroke={axisColor} tick={{ fontSize: 11 }} />
            <YAxis
              stroke={axisColor}
              tick={{ fontSize: 11 }}
              width={56}
              tickFormatter={(v: number) => `+${v}%`}
            />
            <Tooltip
              formatter={(val: number) => [`+${val}% gain needed`, 'Break-Even Recovery']}
              contentStyle={{
                backgroundColor: theme === 'dark' ? '#141414' : '#ffffff',
                borderColor: theme === 'dark' ? '#3C3C3C' : '#cbd5e1',
                color: theme === 'dark' ? '#F2F2F2' : '#0f172a',
                borderRadius: '4px',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="recoveryRequired" radius={[2, 2, 0, 0]}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.label}
                  fill={entry.isSelected ? '#e11d48' : '#64748b'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

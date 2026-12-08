import React, { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '../../context/AppContext';
import type { CoinAnalysis } from '../../types/market';
import {
  convertUsdToCurrency,
  formatDirectCurrency,
} from '../../utils/formatters';
import { ExplainTooltip } from '../Layout/ExplainTooltip';

interface PriceChartProps {
  coin: CoinAnalysis;
}

export const PriceChart: React.FC<PriceChartProps> = ({ coin }) => {
  const { currency, snapshot, theme } = useAppContext();
  const usdToMyr = snapshot?.usdToMyr ?? 4.35;

  const [showSma20, setShowSma20] = useState(true);
  const [showSma50, setShowSma50] = useState(true);
  const [showSma200, setShowSma200] = useState(true);
  const [showSupport, setShowSupport] = useState(true);
  const [showResistance, setShowResistance] = useState(false);

  const chartData = useMemo(() => {
    return (coin.history90d || []).map((pt) => ({
      date: pt.date.slice(5), // MM-DD
      fullDate: pt.date,
      price: convertUsdToCurrency(pt.priceUsd, currency, usdToMyr),
      sma20:
        pt.sma20 !== null
          ? convertUsdToCurrency(pt.sma20, currency, usdToMyr)
          : null,
      sma50:
        pt.sma50 !== null
          ? convertUsdToCurrency(pt.sma50, currency, usdToMyr)
          : null,
      sma200:
        pt.sma200 !== null
          ? convertUsdToCurrency(pt.sma200, currency, usdToMyr)
          : null,
    }));
  }, [coin.history90d, currency, usdToMyr]);

  const s1 = convertUsdToCurrency(coin.indicators.support1Usd, currency, usdToMyr);
  const s2 = convertUsdToCurrency(coin.indicators.support2Usd, currency, usdToMyr);
  const r1 = convertUsdToCurrency(coin.indicators.resistance1Usd, currency, usdToMyr);
  const r2 = convertUsdToCurrency(coin.indicators.resistance2Usd, currency, usdToMyr);

  const gridColor = theme === 'dark' ? '#1f2937' : '#e2e8f0';
  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';

  const toggles = [
    {
      label: 'SMA 20',
      active: showSma20,
      onClick: () => setShowSma20((v) => !v),
      dotColor: 'bg-sky-500',
    },
    {
      label: 'SMA 50',
      active: showSma50,
      onClick: () => setShowSma50((v) => !v),
      dotColor: 'bg-indigo-500',
    },
    {
      label: 'SMA 200',
      active: showSma200,
      onClick: () => setShowSma200((v) => !v),
      dotColor: 'bg-amber-500',
    },
    {
      label: 'Support Lines',
      active: showSupport,
      onClick: () => setShowSupport((v) => !v),
      dotColor: 'bg-emerald-500',
    },
    {
      label: 'Resistance Lines',
      active: showResistance,
      onClick: () => setShowResistance((v) => !v),
      dotColor: 'bg-rose-500',
    },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              90-Day Price & Institutional Trend Chart ({currency})
            </h2>
            <ExplainTooltip termKey="sma200" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Toggle moving averages and support/resistance floors to inspect long-term structure
          </p>
        </div>

        {/* Overlay Toggles */}
        <div className="flex flex-wrap items-center gap-1.5">
          {toggles.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={t.onClick}
              aria-pressed={t.active}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                t.active
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                  : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${t.dotColor}`} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="h-72 flex items-center justify-center text-sm text-slate-500">
          Historical chart data unavailable for {coin.name}. Run daily update to populate.
        </div>
      ) : (
        <div className="h-72 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
            >
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="date"
                stroke={axisColor}
                tick={{ fontSize: 11 }}
                minTickGap={22}
              />
              <YAxis
                stroke={axisColor}
                tick={{ fontSize: 11 }}
                domain={['auto', 'auto']}
                width={74}
                tickFormatter={(val: number) =>
                  formatDirectCurrency(val, currency, { compact: val >= 10000 })
                }
              />
              <Tooltip
                formatter={(val: number, name: string) => [
                  formatDirectCurrency(Number(val), currency),
                  name,
                ]}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.fullDate || label
                }
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                  borderColor: theme === 'dark' ? '#334155' : '#cbd5e1',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />

              <Area
                type="monotone"
                dataKey="price"
                name={`${coin.symbol} Price`}
                stroke="#059669"
                strokeWidth={2.5}
                fill="url(#priceFill)"
              />

              {showSma20 && (
                <Line
                  type="monotone"
                  dataKey="sma20"
                  name="SMA 20"
                  stroke="#0ea5e9"
                  strokeWidth={1.6}
                  dot={false}
                />
              )}

              {showSma50 && (
                <Line
                  type="monotone"
                  dataKey="sma50"
                  name="SMA 50"
                  stroke="#6366f1"
                  strokeWidth={1.8}
                  dot={false}
                />
              )}

              {showSma200 && (
                <Line
                  type="monotone"
                  dataKey="sma200"
                  name="SMA 200"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={false}
                />
              )}

              {showSupport && (
                <>
                  <ReferenceLine
                    y={s1}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    label={{
                      value: 'S1 (30d)',
                      position: 'insideBottomLeft',
                      fill: '#10b981',
                      fontSize: 10,
                    }}
                  />
                  <ReferenceLine
                    y={s2}
                    stroke="#059669"
                    strokeDasharray="2 4"
                    label={{
                      value: 'S2 (90d)',
                      position: 'insideBottomLeft',
                      fill: '#059669',
                      fontSize: 10,
                    }}
                  />
                </>
              )}

              {showResistance && (
                <>
                  <ReferenceLine
                    y={r1}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    label={{
                      value: 'R1 (30d)',
                      position: 'insideTopLeft',
                      fill: '#f43f5e',
                      fontSize: 10,
                    }}
                  />
                  <ReferenceLine
                    y={r2}
                    stroke="#e11d48"
                    strokeDasharray="2 4"
                    label={{
                      value: 'R2 (90d)',
                      position: 'insideTopLeft',
                      fill: '#e11d48',
                      fontSize: 10,
                    }}
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

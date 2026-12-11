import React from 'react';
import {
  ArrowRight,
  Coins,
  PieChart as PieChartIcon,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useAppContext } from '../../context/AppContext';
import type { AllowedCoinId, CurrencyCode, UnifiedPortfolioSummary } from '../../types/market';
import { convertCurrencyAmount } from '../../utils/purchaseCalc';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';

interface UnifiedPortfolioPanelProps {
  portfolio: UnifiedPortfolioSummary;
  onSelectCoin: (coinId: AllowedCoinId) => void;
}

const COIN_COLORS: Record<AllowedCoinId, string> = {
  bitcoin: '#10B981', // emerald-500
  ethereum: '#6366F1', // indigo-500
  solana: '#14B8A6', // teal-500
  ripple: '#0EA5E9', // sky-500
  cardano: '#8B5CF6', // violet-500
  chainlink: '#3B82F6', // blue-500
  litecoin: '#F59E0B', // amber-500
};

export const UnifiedPortfolioPanel: React.FC<UnifiedPortfolioPanelProps> = ({
  portfolio,
  onSelectCoin,
}) => {
  const { currency, snapshot, sendPortfolioValueToZakat } = useAppContext();
  const usdToMyr = snapshot?.usdToMyr ?? 4.35;
  const secondaryCurrency: CurrencyCode = currency === 'MYR' ? 'USD' : 'MYR';

  const totalLiveSecondary = convertCurrencyAmount(
    portfolio.totalLiveValue,
    currency,
    secondaryCurrency,
    usdToMyr
  );
  const totalCostSecondary = convertCurrencyAmount(
    portfolio.totalCost,
    currency,
    secondaryCurrency,
    usdToMyr
  );

  if (portfolio.activeCoinCount === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <PieChartIcon className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          No Spot Holdings Logged Yet
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Switch to <strong>Coin Calculator</strong> and log your spot purchases across any
          of the 7 SAC-verified coins. Your combined portfolio value, allocation chart, and
          1-click Zakat Estimator sync will appear here automatically.
        </p>
        <button
          type="button"
          onClick={() => onSelectCoin('bitcoin')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
        >
          Log Your First BTC Purchase
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const chartData = portfolio.breakdown.map((row) => ({
    name: row.symbol,
    fullName: row.name,
    value: Number(row.currentValueNet.toFixed(2)),
    allocationPct: row.allocationPct,
    color: COIN_COLORS[row.coinId] ?? '#10B981',
  }));

  return (
    <div className="space-y-6">
      {/* Top 4 Combined KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300 mb-1">
            <span className="font-bold">Combined Live Value</span>
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {formatDirectCurrency(portfolio.totalLiveValue, currency)}
          </div>
          <div className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-1 tabular-nums">
            ≈ {formatDirectCurrency(totalLiveSecondary, secondaryCurrency)}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold">Total Capital Invested</span>
            <span className="text-[11px] font-bold text-slate-400">{currency}</span>
          </div>
          <div className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {formatDirectCurrency(portfolio.totalCost, currency)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            ≈ {formatDirectCurrency(totalCostSecondary, secondaryCurrency)}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold">Total Unrealized P&L</span>
            {portfolio.totalUnrealizedPnl >= 0 ? (
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            )}
          </div>
          <div
            className={`text-xl font-extrabold tabular-nums ${
              portfolio.totalUnrealizedPnl >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {portfolio.totalUnrealizedPnl >= 0 ? '+' : ''}
            {formatDirectCurrency(portfolio.totalUnrealizedPnl, currency)}
          </div>
          <div
            className={`text-xs font-bold mt-1 tabular-nums ${
              portfolio.totalUnrealizedPnl >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatSignedPct(portfolio.totalUnrealizedPnlPct, 2)} overall return
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold">SAC Coins Held</span>
            <Coins className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {portfolio.activeCoinCount} / 7 Coins
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {portfolio.totalPurchases} total spot{' '}
            {portfolio.totalPurchases === 1 ? 'purchase' : 'purchases'}
          </div>
        </div>
      </div>

      {/* 1-Click Zakat Sync Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-900/90 dark:to-teal-900/90 text-white p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5 text-emerald-100" />
          <div>
            <h3 className="text-sm sm:text-base font-bold">
              Check Zakat Obligation on Your Live Spot Portfolio
            </h3>
            <p className="text-xs text-emerald-50/90 mt-0.5 tabular-nums">
              Send your combined live value (
              <strong>{formatDirectCurrency(portfolio.totalLiveValue, currency)}</strong>)
              directly into the Shariah Hub 2.5% Zakat Estimator in one click.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => sendPortfolioValueToZakat(portfolio.totalLiveValueMyr)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white text-emerald-700 hover:bg-emerald-50 shadow-sm transition-colors shrink-0"
        >
          Send to Zakat Calculator
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Allocation Donut Chart + Per-Coin Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Donut Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Portfolio Allocation (Live Value)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weight of each Shariah-verified coin in your spot holdings
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={2}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatDirectCurrency(value, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
            {chartData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                    {item.name}
                  </span>
                </div>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {item.allocationPct.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Per-Coin Breakdown Table */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Holdings Breakdown by Coin
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any coin to manage purchases or simulate an average-down buy
            </p>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Coin</th>
                  <th className="py-2 px-2.5 font-semibold">Holdings</th>
                  <th className="py-2 px-2.5 font-semibold">Break-Even</th>
                  <th className="py-2 px-2.5 font-semibold">Live Value</th>
                  <th className="py-2 px-2.5 font-semibold">P&L</th>
                  <th className="py-2 pl-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
                {portfolio.breakdown.map((row) => {
                  const decimals = row.currentPrice >= 500 ? 6 : 4;
                  return (
                    <tr key={row.coinId}>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: COIN_COLORS[row.coinId] ?? '#10B981' }}
                          />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {row.symbol}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {row.allocationPct.toFixed(1)}% weight
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2.5 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {row.totalCoins.toFixed(decimals)} {row.symbol}
                      </td>
                      <td className="py-3 px-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatDirectCurrency(row.breakEvenPrice, currency)}
                      </td>
                      <td className="py-3 px-2.5 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {formatDirectCurrency(row.currentValueNet, currency)}
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            row.unrealizedPnl >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {row.unrealizedPnl >= 0 ? '+' : ''}
                          {formatDirectCurrency(row.unrealizedPnl, currency)} (
                          {formatSignedPct(row.unrealizedPnlPct, 1)})
                        </span>
                      </td>
                      <td className="py-3 pl-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectCoin(row.coinId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 transition-colors"
                        >
                          Manage
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

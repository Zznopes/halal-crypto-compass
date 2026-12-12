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
  bitcoin: '#76B900', // NVIDIA Green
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
  const { currency, snapshot, theme, sendPortfolioValueToZakat } = useAppContext();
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
      <div className="nv-panel p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-sm bg-[#76B900]/15 border border-[#76B900]/40 text-[#4D7C0F] dark:text-[#76B900] flex items-center justify-center mx-auto">
          <PieChartIcon className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
          No Spot Holdings Logged Yet
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-[#8E8E8E] max-w-md mx-auto">
          Switch to <strong>Coin Calculator</strong> and log your spot purchases across any
          of the 7 SAC-verified coins. Your combined portfolio value, allocation chart, and
          1-click Zakat Estimator sync will appear here automatically.
        </p>
        <button
          type="button"
          onClick={() => onSelectCoin('bitcoin')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs nv-btn-primary"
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
    color: COIN_COLORS[row.coinId] ?? '#76B900',
  }));

  return (
    <div className="space-y-6">
      {/* Top 4 Combined KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded bg-[#76B900]/10 border border-[#76B900]/60 p-4">
          <div className="flex items-center justify-between text-xs text-[#4D7C0F] dark:text-[#8CE000] mb-1">
            <span className="font-bold">Combined Live Value</span>
            <Sparkles className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
          </div>
          <div className="text-xl font-extrabold font-mono text-[#3F6212] dark:text-[#8CE000] tabular-nums">
            {formatDirectCurrency(portfolio.totalLiveValue, currency)}
          </div>
          <div className="text-xs font-mono text-slate-700 dark:text-[#C5C5C5] mt-1 tabular-nums">
            ≈ {formatDirectCurrency(totalLiveSecondary, secondaryCurrency)}
          </div>
        </div>

        <div className="nv-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9A9A9A] mb-1">
            <span className="font-semibold">Total Capital Invested</span>
            <span className="text-[11px] font-mono font-bold text-slate-400 dark:text-[#7A7A7A]">
              {currency}
            </span>
          </div>
          <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
            {formatDirectCurrency(portfolio.totalCost, currency)}
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-[#8E8E8E] mt-1 tabular-nums">
            ≈ {formatDirectCurrency(totalCostSecondary, secondaryCurrency)}
          </div>
        </div>

        <div className="nv-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9A9A9A] mb-1">
            <span className="font-semibold">Total Unrealized P&L</span>
            {portfolio.totalUnrealizedPnl >= 0 ? (
              <TrendingUp className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-600 dark:text-[#FF5555]" />
            )}
          </div>
          <div
            className={`text-xl font-extrabold font-mono tabular-nums ${
              portfolio.totalUnrealizedPnl >= 0
                ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                : 'text-rose-600 dark:text-[#FF5555]'
            }`}
          >
            {portfolio.totalUnrealizedPnl >= 0 ? '+' : ''}
            {formatDirectCurrency(portfolio.totalUnrealizedPnl, currency)}
          </div>
          <div
            className={`text-xs font-mono font-bold mt-1 tabular-nums ${
              portfolio.totalUnrealizedPnl >= 0
                ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                : 'text-rose-600 dark:text-[#FF5555]'
            }`}
          >
            {formatSignedPct(portfolio.totalUnrealizedPnlPct, 2)} overall return
          </div>
        </div>

        <div className="nv-panel p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9A9A9A] mb-1">
            <span className="font-semibold">SAC Coins Held</span>
            <Coins className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900]" />
          </div>
          <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
            {portfolio.activeCoinCount} / 7 Coins
          </div>
          <div className="text-xs text-slate-500 dark:text-[#8E8E8E] mt-1 tabular-nums">
            {portfolio.totalPurchases} total spot{' '}
            {portfolio.totalPurchases === 1 ? 'purchase' : 'purchases'}
          </div>
        </div>
      </div>

      {/* 1-Click Zakat Sync Banner */}
      <div className="nv-panel border-l-[3px] border-l-[#76B900] dark:bg-gradient-to-r dark:from-[#76B900]/[0.08] dark:to-[#242424] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5 text-[#4D7C0F] dark:text-[#76B900]" />
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
              Check Zakat Obligation on Your Live Spot Portfolio
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#C5C5C5] mt-0.5 tabular-nums">
              Send your combined live value (
              <strong className="font-mono text-slate-900 dark:text-[#F2F2F2]">
                {formatDirectCurrency(portfolio.totalLiveValue, currency)}
              </strong>
              ) directly into the Shariah Hub 2.5% Zakat Estimator in one click.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => sendPortfolioValueToZakat(portfolio.totalLiveValueMyr)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm shrink-0 nv-btn-primary"
        >
          Send to Zakat Calculator
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Allocation Donut Chart + Per-Coin Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Donut Chart */}
        <div className="lg:col-span-5 nv-panel p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
              Portfolio Allocation (Live Value)
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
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
                    backgroundColor: theme === 'dark' ? '#141414' : '#ffffff',
                    borderColor: theme === 'dark' ? '#3C3C3C' : '#cbd5e1',
                    color: theme === 'dark' ? '#F2F2F2' : '#0f172a',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
            {chartData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 nv-recessed"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-bold text-slate-800 dark:text-[#F2F2F2] truncate">
                    {item.name}
                  </span>
                </div>
                <span className="font-semibold text-slate-600 dark:text-[#C5C5C5]">
                  {item.allocationPct.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Per-Coin Breakdown Table */}
        <div className="lg:col-span-7 nv-panel p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
              Holdings Breakdown by Coin
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#8E8E8E]">
              Click any coin to manage purchases or simulate an average-down buy
            </p>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#333333] text-slate-500 dark:text-[#9A9A9A]">
                  <th className="py-2 pr-3 font-semibold">Coin</th>
                  <th className="py-2 px-2.5 font-semibold">Holdings</th>
                  <th className="py-2 px-2.5 font-semibold">Break-Even</th>
                  <th className="py-2 px-2.5 font-semibold">Live Value</th>
                  <th className="py-2 px-2.5 font-semibold">P&L</th>
                  <th className="py-2 pl-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#2E2E2E] font-mono tabular-nums">
                {portfolio.breakdown.map((row) => {
                  const decimals = row.currentPrice >= 500 ? 6 : 4;
                  return (
                    <tr key={row.coinId}>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: COIN_COLORS[row.coinId] ?? '#76B900' }}
                          />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-[#F2F2F2]">
                              {row.symbol}
                            </div>
                            <div className="text-[10px] text-slate-400 dark:text-[#8A8A8A]">
                              {row.allocationPct.toFixed(1)}% weight
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2.5 font-semibold text-slate-800 dark:text-[#E5E5E5] whitespace-nowrap">
                        {row.totalCoins.toFixed(decimals)} {row.symbol}
                      </td>
                      <td className="py-3 px-2.5 text-slate-700 dark:text-[#C5C5C5] whitespace-nowrap">
                        {formatDirectCurrency(row.breakEvenPrice, currency)}
                      </td>
                      <td className="py-3 px-2.5 font-bold text-slate-900 dark:text-[#F2F2F2] whitespace-nowrap">
                        {formatDirectCurrency(row.currentValueNet, currency)}
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            row.unrealizedPnl >= 0
                              ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                              : 'text-rose-600 dark:text-[#FF5555]'
                          }`}
                        >
                          {row.unrealizedPnl >= 0 ? '+' : ''}
                          {formatDirectCurrency(row.unrealizedPnl, currency)} (
                          {formatSignedPct(row.unrealizedPnlPct, 1)})
                        </span>
                      </td>
                      <td className="py-3 pl-2.5 text-right whitespace-nowrap font-sans">
                        <button
                          type="button"
                          onClick={() => onSelectCoin(row.coinId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] nv-btn-secondary hover:border-[#76B900] dark:hover:border-[#76B900]"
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

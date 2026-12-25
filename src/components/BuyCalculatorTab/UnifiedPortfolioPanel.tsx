import React from 'react';
import {
  ArrowRight,
  Coins,
  Plus,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useAppContext } from '../../context/AppContext';
import { SHARIAH_ALLOWLIST } from '../../config/shariahAllowlist';
import { COIN_BRAND_META } from '../../config/coinBrandMeta';
import type {
  AllowedCoinId,
  CurrencyCode,
  UnifiedPortfolioSummary,
} from '../../types/market';
import { convertCurrencyAmount } from '../../utils/purchaseCalc';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';
import { CoinAvatar } from '../Layout/CoinAvatar';

interface UnifiedPortfolioPanelProps {
  portfolio: UnifiedPortfolioSummary;
  onSelectCoin: (coinId: AllowedCoinId) => void;
}

export const UnifiedPortfolioPanel: React.FC<UnifiedPortfolioPanelProps> = ({
  portfolio,
  onSelectCoin,
}) => {
  const {
    currency,
    snapshot,
    theme,
    hideBalances,
    sendPortfolioValueToZakat,
  } = useAppContext();
  const usdToMyr = snapshot?.usdToMyr ?? 4.35;
  const secondaryCurrency: CurrencyCode = currency === 'MYR' ? 'USD' : 'MYR';

  const maskedPrimary = currency === 'MYR' ? 'RM ••••••' : '$••••••';
  const maskedSecondary = secondaryCurrency === 'MYR' ? 'RM ••••' : '$••••';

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

  const breakdownMap = new Map(portfolio.breakdown.map((b) => [b.coinId, b]));
  const pnlPositive = portfolio.totalUnrealizedPnl >= 0;

  const chartData = portfolio.breakdown.map((row) => ({
    name: row.symbol,
    fullName: row.name,
    value: Number(row.currentValueNet.toFixed(2)),
    allocationPct: row.allocationPct,
    color: COIN_BRAND_META[row.coinId]?.color ?? '#1D63DC',
  }));

  return (
    <div className="space-y-6">
      {/* Luno Portfolio Profit & Loss Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#12326B] to-[#1D63DC] text-white p-5 shadow-sm">
          <div className="text-xs font-semibold text-blue-100 mb-1">
            Combined Wallet Value
          </div>
          <div className="text-2xl font-extrabold tabular-nums">
            {hideBalances
              ? maskedPrimary
              : formatDirectCurrency(portfolio.totalLiveValue, currency)}
          </div>
          <div className="text-xs text-blue-200 mt-1 tabular-nums">
            ≈ {hideBalances ? maskedSecondary : formatDirectCurrency(totalLiveSecondary, secondaryCurrency)}
          </div>
        </div>

        <div className="luno-card p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold">Total Money In (Cost)</span>
            <span className="text-[11px] font-bold text-slate-400">{currency}</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {hideBalances
              ? maskedPrimary
              : formatDirectCurrency(portfolio.totalCost, currency)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            ≈ {hideBalances ? maskedSecondary : formatDirectCurrency(totalCostSecondary, secondaryCurrency)}
          </div>
        </div>

        <div className="luno-card p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold">Total Profit / Loss</span>
            {pnlPositive ? (
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            )}
          </div>
          <div
            className={`text-2xl font-extrabold tabular-nums ${
              portfolio.activeCoinCount === 0
                ? 'text-slate-400'
                : pnlPositive
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {hideBalances
              ? '••••••'
              : `${pnlPositive && portfolio.activeCoinCount > 0 ? '+' : ''}${formatDirectCurrency(
                  portfolio.totalUnrealizedPnl,
                  currency
                )}`}
          </div>
          <div
            className={`text-xs font-bold mt-1 tabular-nums ${
              portfolio.activeCoinCount === 0
                ? 'text-slate-400'
                : pnlPositive
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {hideBalances
              ? 'Hidden'
              : portfolio.activeCoinCount === 0
              ? 'No purchases logged'
              : `${formatSignedPct(portfolio.totalUnrealizedPnlPct, 2)} overall`}
          </div>
        </div>

        <div className="luno-card p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold">Active SAC Wallets</span>
            <Coins className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA]" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {portfolio.activeCoinCount} / 7
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {portfolio.totalPurchases} spot{' '}
            {portfolio.totalPurchases === 1 ? 'purchase' : 'purchases'} logged
          </div>
        </div>
      </div>

      {/* 1-Click Zakat Sync Banner */}
      {portfolio.totalLiveValue > 0 && (
        <div className="luno-card border-l-4 border-l-emerald-500 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Check Zakat Obligation on Your Spot Wallets
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                Send your combined live value (
                <strong className="text-slate-900 dark:text-white">
                  {hideBalances
                    ? maskedPrimary
                    : formatDirectCurrency(portfolio.totalLiveValue, currency)}
                </strong>
                ) into the Shariah Hub 2.5% Zakat Estimator in one tap.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => sendPortfolioValueToZakat(portfolio.totalLiveValueMyr)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
          >
            Send to Zakat Calculator
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Split: All 7 SAC Coin Wallets List + Allocation Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* All 7 Individual SAC Coin Wallets (Always Visible Like Luno Wallets Tab) */}
        <div className="lg:col-span-7 luno-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-[#1E2F4D]">
            <div>
              <h3 className="text-base font-bold text-[#12326B] dark:text-white">
                Your 7 SAC-Verified Spot Wallets
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tap any wallet to log buys, inspect break-even, or simulate repeat DCA
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-[#1A2945]">
            {SHARIAH_ALLOWLIST.map((cfg) => {
              const row = breakdownMap.get(cfg.id);
              const coinLive = snapshot?.coins.find((c) => c.id === cfg.id);
              const liveSpot = coinLive
                ? currency === 'MYR'
                  ? coinLive.priceMyr
                  : coinLive.priceUsd
                : 0;
              const decimals = liveSpot >= 500 ? 6 : 4;

              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => onSelectCoin(cfg.id)}
                  className="w-full py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F4F6F9] dark:hover:bg-[#0D1629] flex items-center justify-between gap-3 text-left transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CoinAvatar coinId={cfg.id} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {cfg.name}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          {cfg.symbol}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {row ? (
                          hideBalances ? (
                            `•••••• ${cfg.symbol}`
                          ) : (
                            <>
                              {row.totalCoins.toFixed(decimals)} {cfg.symbol} • BE:{' '}
                              {formatDirectCurrency(row.breakEvenPrice, currency)}
                            </>
                          )
                        ) : (
                          `Spot: ${formatDirectCurrency(liveSpot, currency)}`
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {row ? (
                      <div className="text-right tabular-nums">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {hideBalances
                            ? maskedPrimary
                            : formatDirectCurrency(row.currentValueNet, currency)}
                        </div>
                        <div
                          className={`text-[11px] font-bold ${
                            row.unrealizedPnl >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {hideBalances
                            ? '••%'
                            : formatSignedPct(row.unrealizedPnlPct, 1)}
                        </div>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EBF2FF] text-[#1D63DC] dark:bg-[#1D63DC]/20 dark:text-[#60A5FA] group-hover:bg-[#1D63DC] group-hover:text-white transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                        Log Buy
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-500 group-hover:text-[#1D63DC] transition-colors hidden sm:block" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Allocation Donut Chart */}
        <div className="lg:col-span-5 luno-card p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#12326B] dark:text-white">
              Portfolio Allocation
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weight of each Shariah-verified coin by live value
            </p>
          </div>

          {chartData.length === 0 ? (
            <div className="luno-recessed border-dashed p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Your portfolio chart will appear here
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any wallet on the left to log your first spot purchase.
              </p>
            </div>
          ) : (
            <>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={2}
                    >
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) =>
                        hideBalances
                          ? maskedPrimary
                          : formatDirectCurrency(value, currency)
                      }
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#162440' : '#ffffff',
                        borderColor: theme === 'dark' ? '#263B63' : '#e2e8f0',
                        color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
                        borderRadius: '10px',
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
                    className="flex items-center justify-between gap-2 px-3 py-2 luno-recessed"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {item.allocationPct.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency, formatSignedPct } from '../../utils/formatters';

export const LivePriceTicker: React.FC = () => {
  const {
    snapshot,
    currency,
    selectCoinForDeepDive,
    isRefreshingLive,
    autoRefreshEnabled,
    toggleAutoRefresh,
    secondsUntilNextRefresh,
    priceDirections,
    refreshLiveSpotPrices,
    livePriceSource,
  } = useAppContext();

  if (!snapshot || snapshot.coins.length === 0) return null;

  const btc = snapshot.coins.find((c) => c.id === 'bitcoin') ?? snapshot.coins[0];
  const otherCoins = snapshot.coins.filter((c) => c.id !== btc.id);

  const btcPrimary = currency === 'MYR' ? btc.priceMyr : btc.priceUsd;
  const btcSecondary = currency === 'MYR' ? btc.priceUsd : btc.priceMyr;
  const secondaryCurrency = currency === 'MYR' ? 'USD' : 'MYR';
  const btcDir = priceDirections[btc.id] ?? 'flat';
  const btcPositive = btc.change24h >= 0;

  return (
    <div
      aria-label="Live 60-second Shariah crypto price ticker"
      className="bg-slate-50/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          {/* Left: Prominent Bitcoin Live Ticker + Countdown on Mobile */}
          <div className="flex flex-wrap items-center justify-between lg:justify-start gap-2 shrink-0">
            <button
              type="button"
              onClick={() => selectCoinForDeepDive(btc.id)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-colors text-left ${
                btcDir === 'up'
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700'
                  : btcDir === 'down'
                  ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700'
                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600'
              }`}
              title="Open Bitcoin Deep-Dive"
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    autoRefreshEnabled
                      ? 'bg-emerald-500 animate-pulse'
                      : 'bg-amber-500'
                  }`}
                />
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {autoRefreshEnabled ? 'LIVE' : 'PAUSED'}
                </span>
              </span>

              <span className="text-xs font-bold text-slate-900 dark:text-white">
                BTC
              </span>

              <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                {formatDirectCurrency(btcPrimary, currency)}
              </span>

              <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                ({formatDirectCurrency(btcSecondary, secondaryCurrency)})
              </span>

              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                  btcPositive
                    ? 'bg-emerald-100/80 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                    : 'bg-rose-100/80 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                }`}
              >
                {btcPositive ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                {formatSignedPct(btc.change24h, 2)}
              </span>
            </button>

            {/* Mobile Refresh Controls */}
            <div className="flex lg:hidden items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {isRefreshingLive
                  ? 'Updating...'
                  : autoRefreshEnabled
                  ? `${secondsUntilNextRefresh}s`
                  : 'Paused'}
              </span>
              <button
                type="button"
                onClick={toggleAutoRefresh}
                aria-label={
                  autoRefreshEnabled
                    ? 'Pause 60-second auto-refresh'
                    : 'Resume 60-second auto-refresh'
                }
                title={
                  autoRefreshEnabled
                    ? 'Pause 60s Auto-Refresh'
                    : 'Resume 60s Auto-Refresh'
                }
                className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                {autoRefreshEnabled ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={refreshLiveSpotPrices}
                disabled={isRefreshingLive}
                aria-label="Refresh live prices now"
                title="Refresh live prices now"
                className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* Middle: Scrollable Strip of Remaining 6 SAC-Verified Coins */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 min-w-0">
            {otherCoins.map((coin) => {
              const price = currency === 'MYR' ? coin.priceMyr : coin.priceUsd;
              const isPos = coin.change24h >= 0;
              const dir = priceDirections[coin.id] ?? 'flat';
              return (
                <button
                  key={coin.id}
                  type="button"
                  onClick={() => selectCoinForDeepDive(coin.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs whitespace-nowrap shrink-0 transition-colors ${
                    dir === 'up'
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : dir === 'down'
                      ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                      : 'bg-white/80 dark:bg-[#111827]/80 border-slate-200/80 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700'
                  }`}
                  title={`Open ${coin.name} Deep-Dive`}
                >
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {coin.symbol}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    {formatDirectCurrency(price, currency)}
                  </span>
                  <span
                    className={`text-[10px] font-semibold tabular-nums ${
                      isPos
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatSignedPct(coin.change24h, 1)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Desktop 60s Countdown & Controls */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="text-right leading-tight">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                {isRefreshingLive
                  ? 'Updating spot...'
                  : autoRefreshEnabled
                  ? `Next refresh in ${secondsUntilNextRefresh}s`
                  : 'Auto-refresh paused'}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500">
                {livePriceSource === 'coingecko'
                  ? 'CoinGecko Live • 60s'
                  : livePriceSource === 'binance'
                  ? 'Binance Spot Fallback • 60s'
                  : 'Daily Snapshot'}
              </div>
            </div>

            <button
              type="button"
              onClick={toggleAutoRefresh}
              aria-label={
                autoRefreshEnabled
                  ? 'Pause 60-second auto-refresh'
                  : 'Resume 60-second auto-refresh'
              }
              title={
                autoRefreshEnabled
                  ? 'Pause 60-second auto-refresh'
                  : 'Resume 60-second auto-refresh'
              }
              className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              {autoRefreshEnabled ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={refreshLiveSpotPrices}
              disabled={isRefreshingLive}
              aria-label="Refresh live prices now"
              title="Refresh live prices now"
              className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

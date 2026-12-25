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
import { CoinAvatar } from './CoinAvatar';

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
  const btcDir = priceDirections[btc.id] ?? 'flat';
  const btcPositive = btc.change24h >= 0;

  return (
    <div
      aria-label="Live 60-second Shariah crypto price ticker"
      className="lg:sticky lg:top-0 z-30 bg-white/90 dark:bg-[#0E182D]/90 backdrop-blur border-b border-slate-200 dark:border-[#1E2F4D]"
    >
      <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 py-2">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          {/* Left: Highlighted Live BTC Pill + Mobile Controls */}
          <div className="flex items-center justify-between lg:justify-start gap-2 shrink-0">
            <button
              type="button"
              onClick={() => selectCoinForDeepDive(btc.id)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border transition-colors text-left ${
                btcDir === 'up'
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400'
                  : btcDir === 'down'
                  ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-400'
                  : 'bg-[#F4F6F9] dark:bg-[#111C33] border-slate-200 dark:border-[#1E2F4D] hover:border-[#1D63DC]'
              }`}
              title="Open Bitcoin Chart & Details"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  autoRefreshEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              <CoinAvatar coinId={btc.id} size="xs" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                BTC
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {formatDirectCurrency(btcPrimary, currency)}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-full ${
                  btcPositive
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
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

            {/* Mobile Auto-Refresh Controls */}
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {isRefreshingLive
                  ? 'Sync...'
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
                className="p-1.5 rounded-full bg-slate-100 dark:bg-[#162440] text-slate-600 dark:text-slate-300"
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
                className="p-1.5 rounded-full bg-[#EBF2FF] dark:bg-[#1D63DC]/20 text-[#1D63DC] dark:text-[#60A5FA]"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* Middle: Scrollable Remaining 6 Coins */}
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs whitespace-nowrap shrink-0 transition-colors ${
                    dir === 'up'
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400'
                      : dir === 'down'
                      ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-400'
                      : 'bg-[#F4F6F9] dark:bg-[#111C33] border-slate-200 dark:border-[#1E2F4D] hover:border-[#1D63DC]'
                  }`}
                  title={`Open ${coin.name} Details`}
                >
                  <CoinAvatar coinId={coin.id} size="xs" />
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {coin.symbol}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    {formatDirectCurrency(price, currency)}
                  </span>
                  <span
                    className={`text-[10px] font-bold tabular-nums ${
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

          {/* Right: Desktop Countdown & Source */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="text-right leading-tight">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                {isRefreshingLive
                  ? 'Syncing...'
                  : autoRefreshEnabled
                  ? `Next sync in ${secondsUntilNextRefresh}s`
                  : 'Sync paused'}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {livePriceSource === 'coingecko'
                  ? 'CoinGecko Live'
                  : livePriceSource === 'binance'
                  ? 'Binance Spot Fallback'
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
              className="p-1.5 rounded-full bg-slate-100 dark:bg-[#162440] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1E3156] transition-colors"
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
              className="p-1.5 rounded-full bg-[#EBF2FF] dark:bg-[#1D63DC]/20 text-[#1D63DC] dark:text-[#60A5FA] hover:bg-blue-100 dark:hover:bg-[#1D63DC]/30 transition-colors"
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

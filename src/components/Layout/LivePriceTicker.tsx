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
      className="lg:sticky lg:top-0 z-30 bg-slate-100/95 dark:bg-[#141414]/95 backdrop-blur border-b border-slate-300 dark:border-[#2A2A2A]"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          {/* Left: Prominent Bitcoin Telemetry Tile + Mobile Controls */}
          <div className="flex flex-wrap items-center justify-between lg:justify-start gap-2 shrink-0">
            <button
              type="button"
              onClick={() => selectCoinForDeepDive(btc.id)}
              className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-sm border transition-colors text-left ${
                btcDir === 'up'
                  ? 'bg-[#76B900]/15 border-[#76B900]'
                  : btcDir === 'down'
                  ? 'bg-rose-500/10 border-rose-500/60'
                  : 'bg-white dark:bg-[#1D1D1D] border-slate-300 dark:border-[#2E2E2E] hover:border-[#76B900] dark:hover:border-[#76B900]'
              }`}
              title="Open Bitcoin Deep-Dive"
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    autoRefreshEnabled
                      ? 'bg-[#76B900] animate-pulse'
                      : 'bg-amber-500'
                  }`}
                />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#4D7C0F] dark:text-[#76B900]">
                  {autoRefreshEnabled ? 'LIVE' : 'PAUSED'}
                </span>
              </span>

              <span className="text-xs font-bold font-mono text-slate-900 dark:text-[#F2F2F2]">
                BTC
              </span>

              <span className="text-xs sm:text-sm font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                {formatDirectCurrency(btcPrimary, currency)}
              </span>

              <span className="hidden sm:inline text-[11px] font-mono text-slate-500 dark:text-[#8E8E8E] tabular-nums">
                ({formatDirectCurrency(btcSecondary, secondaryCurrency)})
              </span>

              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded-sm ${
                  btcPositive
                    ? 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000]'
                    : 'bg-rose-500/15 text-rose-600 dark:text-[#FF5555]'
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
              <span className="text-[11px] font-mono font-medium text-slate-500 dark:text-[#8E8E8E] tabular-nums">
                {isRefreshingLive
                  ? 'Syncing...'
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
                className="p-1.5 nv-btn-secondary"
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
                className="p-1.5 nv-btn-secondary text-[#4D7C0F] dark:text-[#76B900]"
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-xs whitespace-nowrap shrink-0 transition-colors ${
                    dir === 'up'
                      ? 'bg-[#76B900]/15 border-[#76B900]'
                      : dir === 'down'
                      ? 'bg-rose-500/10 border-rose-500/60'
                      : 'bg-white dark:bg-[#1D1D1D] border-slate-300 dark:border-[#2E2E2E] hover:border-[#76B900] dark:hover:border-[#76B900]'
                  }`}
                  title={`Open ${coin.name} Deep-Dive`}
                >
                  <span className="font-mono font-bold text-slate-700 dark:text-[#D4D4D4]">
                    {coin.symbol}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-[#F2F2F2] tabular-nums">
                    {formatDirectCurrency(price, currency)}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold tabular-nums ${
                      isPos
                        ? 'text-[#4D7C0F] dark:text-[#8CE000]'
                        : 'text-rose-600 dark:text-[#FF5555]'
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
              <div className="text-[11px] font-mono font-semibold text-slate-700 dark:text-[#D4D4D4] tabular-nums">
                {isRefreshingLive
                  ? 'SYNCING SPOT...'
                  : autoRefreshEnabled
                  ? `SYNC IN ${secondsUntilNextRefresh}s`
                  : 'SYNC PAUSED'}
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-[#737373]">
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
              className="p-1.5 nv-btn-secondary"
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
              className="p-1.5 nv-btn-secondary text-[#4D7C0F] dark:text-[#76B900]"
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

import React, { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatKualaLumpurTimestamp } from '../../utils/formatters';

export const SyncStatusCard: React.FC = () => {
  const {
    snapshot,
    isRefreshingLive,
    lastLiveSpotRefresh,
    refreshLiveSpotPrices,
  } = useAppContext();

  const [guideOpen, setGuideOpen] = useState(true);

  if (!snapshot) return null;

  const isLive = snapshot.dataStatus === 'live';
  const health = snapshot.sourceHealth;

  return (
    <div className="space-y-4">
      {/* Pipeline Status Card (NVIDIA Drivers & System Style) */}
      <div className="nv-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#1D63DC] dark:text-[#60A5FA]" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#12326B] dark:text-white">
                Autonomous Daily Analysis Pipeline Health
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Zero paid API keys required • Public CoinGecko + Alternative.me ingestion
              with graceful fallback caching
            </p>
          </div>

          <button
            type="button"
            onClick={refreshLiveSpotPrices}
            disabled={isRefreshingLive}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs nv-btn-primary"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshingLive ? 'animate-spin' : ''}`}
            />
            {isRefreshingLive ? 'Refreshing Spot Prices...' : 'Refresh Live Spot Prices Now'}
          </button>
        </div>

        {/* Telemetry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="nv-recessed p-3.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Last Scheduled Run
            </div>
            <div className="text-xs sm:text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#1D63DC] dark:text-[#60A5FA] shrink-0" />
              {formatKualaLumpurTimestamp(snapshot.generatedAt)}
            </div>
            {lastLiveSpotRefresh && (
              <div className="text-[10px] font-mono text-[#1D63DC] dark:text-emerald-400 mt-1 tabular-nums">
                Browser spot refresh: {formatKualaLumpurTimestamp(lastLiveSpotRefresh)}
              </div>
            )}
          </div>

          <div className="nv-recessed p-3.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Snapshot Feed Status
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isLive ? 'bg-[#1D63DC]' : 'bg-amber-500'
                }`}
              />
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {isLive ? 'Live (Verified)' : 'Cached Fallback'}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              7/7 Allowlisted Shariah Coins Enforced
            </div>
          </div>

          <div className="nv-recessed p-3.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              CoinGecko Public API
            </div>
            <div className="text-xs sm:text-sm font-mono font-bold text-slate-900 dark:text-white uppercase tabular-nums">
              {health?.coingeckoStatus || 'OK'}{' '}
              {health?.coingeckoLatencyMs ? `(${health.coingeckoLatencyMs} ms)` : ''}
            </div>
            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              USD/MYR: RM {snapshot.usdToMyr.toFixed(4)}
            </div>
          </div>

          <div className="nv-recessed p-3.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Fear & Greed Index Feed
            </div>
            <div className="text-xs sm:text-sm font-mono font-bold text-slate-900 dark:text-white uppercase tabular-nums">
              {health?.fearGreedStatus || 'OK'}{' '}
              {health?.fearGreedLatencyMs ? `(${health.fearGreedLatencyMs} ms)` : ''}
            </div>
            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              Current Index: {snapshot.marketSentiment.fearGreedValue}/100 (
              {snapshot.marketSentiment.fearGreedLabel})
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Google Antigravity /automation Setup Guide */}
      <div className="nv-panel overflow-hidden">
        <button
          type="button"
          onClick={() => setGuideOpen((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-[#162440] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA]" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Google Antigravity{' '}
                <code className="text-[#1D63DC] dark:text-emerald-400">/automation</code>{' '}
                Daily Scheduling Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Run HalalCrypto Compass autonomously every morning at 08:00 AM MYT
              </p>
            </div>
          </div>
          {guideOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400 dark:text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-400" />
          )}
        </button>

        {guideOpen && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-[#1E2F4D] space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <p>
              Invoke{' '}
              <code className="px-1.5 py-0.5 rounded-lg bg-slate-100 dark:bg-[#0D1629] border border-slate-200 dark:border-[#1E2F4D] font-semibold">
                /automation
              </code>{' '}
              inside Google Antigravity with the following standing configuration:
            </p>
            <div className="rounded-xl bg-[#0D1629] border border-[#1E2F4D] text-slate-100 p-4 font-mono text-xs overflow-x-auto space-y-1.5">
              <div className="text-emerald-400"># 1. Daily 08:00 AM Kuala Lumpur Schedule</div>
              <div>CRON_TZ=Asia/Kuala_Lumpur 0 8 * * *</div>
              <div className="text-emerald-400 pt-2">
                # 2. Daily Fetch, Indicator Math, Markdown Brief & Unit Tests
              </div>
              <div>node scripts/daily_update.mjs && npm test</div>
              <div className="text-emerald-400 pt-2"># 3. Optional Static Build & Git Deployment</div>
              <div>npm run build</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

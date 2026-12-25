import React from 'react';
import { CheckCircle2, Clock, FileText, RefreshCw, Sparkles } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatKualaLumpurTimestamp } from '../../utils/formatters';

export const DailyBriefCard: React.FC = () => {
  const {
    snapshot,
    isRefreshingLive,
    lastLiveSpotRefresh,
    liveRefreshError,
    refreshLiveSpotPrices,
    setActiveTab,
  } = useAppContext();

  if (!snapshot) return null;

  const isLive = snapshot.dataStatus === 'live';

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Compact Status Bar */}
      <div className="luno-card px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
              isLive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isLive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {isLive ? 'Daily Live Snapshot' : 'Cached Fallback'}
          </span>

          <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 text-[11px] font-medium tabular-nums">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{formatKualaLumpurTimestamp(snapshot.generatedAt)}</span>
          </span>

          <span className="hidden sm:inline text-slate-300 dark:text-slate-600">|</span>

          <span className="text-slate-500 dark:text-slate-400 text-[11px] tabular-nums">
            FX:{' '}
            <strong className="text-slate-800 dark:text-slate-100">
              1 USD = RM {snapshot.usdToMyr.toFixed(4)}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastLiveSpotRefresh && (
            <span className="hidden sm:inline text-[11px] font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
              Synced {formatKualaLumpurTimestamp(lastLiveSpotRefresh)}
            </span>
          )}
          <button
            type="button"
            onClick={refreshLiveSpotPrices}
            disabled={isRefreshingLive}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs luno-btn-secondary"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#1D63DC] dark:text-[#60A5FA] ${
                isRefreshingLive ? 'animate-spin' : ''
              }`}
            />
            {isRefreshingLive ? 'Syncing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {liveRefreshError && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          {liveRefreshError}
        </div>
      )}

      {/* Main Plain-English Market Brief Card */}
      <div className="luno-card p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 luno-kicker">
              <Sparkles className="w-3.5 h-3.5" />
              Today’s Plain-English Market Brief
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('automation')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#1D63DC] dark:text-slate-400 dark:hover:text-[#60A5FA] transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              Full Daily Report
            </button>
          </div>

          <h1 className="text-lg sm:text-xl font-extrabold text-[#12326B] dark:text-white leading-snug mb-4">
            {snapshot.executiveSummary.headline}
          </h1>

          <ul className="space-y-2.5">
            {snapshot.executiveSummary.bulletInsights.map((insight, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                <span className="tabular-nums">{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

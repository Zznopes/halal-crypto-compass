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
    <div className="space-y-3">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 px-4 py-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold ${
              isLive
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isLive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {isLive ? 'Live Daily Snapshot' : 'Cached Fallback Snapshot'}
          </span>

          <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Last Daily Run: <strong>{formatKualaLumpurTimestamp(snapshot.generatedAt)}</strong>
          </span>

          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>

          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            FX Rate: <strong className="text-slate-700 dark:text-slate-200">1 USD = RM {snapshot.usdToMyr.toFixed(4)}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastLiveSpotRefresh && (
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
              Spot updated {formatKualaLumpurTimestamp(lastLiveSpotRefresh)}
            </span>
          )}
          <button
            type="button"
            onClick={refreshLiveSpotPrices}
            disabled={isRefreshingLive}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`}
            />
            {isRefreshingLive ? 'Refreshing...' : 'Quick Refresh'}
          </button>
        </div>
      </div>

      {liveRefreshError && (
        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
          Live browser refresh notice: {liveRefreshError} (Showing verified daily snapshot data.)
        </div>
      )}

      {/* Main Daily Brief Card */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <Sparkles className="w-4 h-4" />
            Today’s Plain-English Market Brief
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('automation')}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            View Full Markdown Report
          </button>
        </div>

        <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug mb-4">
          {snapshot.executiveSummary.headline}
        </h1>

        <ul className="space-y-2.5">
          {snapshot.executiveSummary.bulletInsights.map((insight, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
              <span className="tabular-nums">{insight}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

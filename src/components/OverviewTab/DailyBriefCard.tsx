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
      {/* Top Status Strip (NVIDIA Driver Status Bar Style) */}
      <div className="nv-panel px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[11px] font-mono font-bold uppercase tracking-wider border ${
              isLive
                ? 'bg-[#76B900]/15 text-[#4D7C0F] dark:text-[#8CE000] border-[#76B900]/40'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isLive ? 'bg-[#76B900]' : 'bg-amber-500'
              }`}
            />
            {isLive ? 'Live Daily Snapshot' : 'Cached Fallback Snapshot'}
          </span>

          <span className="inline-flex items-center gap-1 text-slate-600 dark:text-[#B5B5B5] font-mono text-[11px] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-[#7A7A7A]" />
            <span>{formatKualaLumpurTimestamp(snapshot.generatedAt)}</span>
          </span>

          <span className="hidden sm:inline text-slate-300 dark:text-[#3A3A3A]">|</span>

          <span className="text-slate-500 dark:text-[#9A9A9A] font-mono text-[11px] tabular-nums">
            FX:{' '}
            <strong className="text-slate-800 dark:text-[#F2F2F2]">
              1 USD = RM {snapshot.usdToMyr.toFixed(4)}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastLiveSpotRefresh && (
            <span className="text-[11px] font-mono text-[#4D7C0F] dark:text-[#8CE000] tabular-nums">
              Synced {formatKualaLumpurTimestamp(lastLiveSpotRefresh)}
            </span>
          )}
          <button
            type="button"
            onClick={refreshLiveSpotPrices}
            disabled={isRefreshingLive}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs nv-btn-primary"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`}
            />
            {isRefreshingLive ? 'Refreshing...' : 'Quick Refresh'}
          </button>
        </div>
      </div>

      {liveRefreshError && (
        <div className="nv-recessed border-l-[3px] border-l-amber-500 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
          Live browser refresh notice: {liveRefreshError} (Showing verified daily snapshot data.)
        </div>
      )}

      {/* Main Daily Brief Spotlight Card */}
      <div className="nv-panel relative overflow-hidden p-5 sm:p-6 border-l-[3px] border-l-[#76B900] dark:bg-gradient-to-br dark:from-[#76B900]/[0.07] dark:via-[#242424] dark:to-[#242424] flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 nv-kicker">
              <Sparkles className="w-3.5 h-3.5" />
              Today’s Plain-English Market Brief
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('automation')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#4D7C0F] dark:text-[#9A9A9A] dark:hover:text-[#76B900] transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              View Full Markdown Report
            </button>
          </div>

          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-[#F2F2F2] leading-snug mb-4">
            {snapshot.executiveSummary.headline}
          </h1>

          <ul className="space-y-2.5">
            {snapshot.executiveSummary.bulletInsights.map((insight, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-[#D4D4D4] leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-1" />
                <span className="tabular-nums">{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

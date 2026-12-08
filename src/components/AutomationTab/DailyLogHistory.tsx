import React, { useState } from 'react';
import { Download, Eye, EyeOff, FileText, History } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency } from '../../utils/formatters';

export const DailyLogHistory: React.FC = () => {
  const { snapshot, historyLog, currency } = useAppContext();
  const [showMarkdownPreview, setShowMarkdownPreview] = useState(false);

  if (!snapshot) return null;

  const reportFilename =
    snapshot.reportFilename || `${snapshot.generatedAt.slice(0, 10)}.md`;
  const markdownText =
    snapshot.dailyReportMarkdown ||
    `# HalalCrypto Compass Daily Brief (${reportFilename})\n\n${snapshot.executiveSummary.headline}\n\n` +
      snapshot.executiveSummary.bulletInsights.map((b) => `- ${b}`).join('\n');

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = reportFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Today's Auto-Generated Markdown Report Card */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Today’s Auto-Generated Markdown Report (
                <code className="text-xs text-emerald-700 dark:text-emerald-400">
                  reports/{reportFilename}
                </code>
                )
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Plain-English institutional brief archived automatically by{' '}
                <code>scripts/daily_update.mjs</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMarkdownPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              {showMarkdownPreview ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Hide Report Viewer
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  View Report
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download {reportFilename}
            </button>
          </div>
        </div>

        {showMarkdownPreview && (
          <pre className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300 overflow-x-auto whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
            {markdownText}
          </pre>
        )}
      </div>

      {/* Rolling 90-Day History Table */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Rolling 90-Day Daily Snapshot Archive (<code>history_log.json</code>)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Historical log of daily automated runs displayed in {currency}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-4">Date (MYT)</th>
                <th className="py-3 px-4">Feed</th>
                <th className="py-3 px-4">BTC Spot ({currency})</th>
                <th className="py-3 px-4">ETH Spot ({currency})</th>
                <th className="py-3 px-4">Fear & Greed</th>
                <th className="py-3 px-4">Top DCA Opportunity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {historyLog.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-6 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    No historical snapshots recorded yet. Run{' '}
                    <code>node scripts/daily_update.mjs</code> to log today’s snapshot.
                  </td>
                </tr>
              ) : (
                historyLog.map((entry) => {
                  const btcVal =
                    currency === 'MYR' ? entry.btcPriceMyr : entry.btcPriceUsd;
                  const ethVal =
                    currency === 'MYR' ? entry.ethPriceMyr : entry.ethPriceUsd;

                  return (
                    <tr
                      key={entry.date}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {entry.date}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            entry.dataStatus === 'live'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          {entry.dataStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {formatDirectCurrency(btcVal, currency)}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {formatDirectCurrency(ethVal, currency)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-700 dark:text-slate-300">
                        {entry.fearGreedValue}/100 ({entry.fearGreedLabel})
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {entry.topDcaCoinSymbol} ({entry.topDcaScore}/100)
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

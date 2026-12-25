import React, { useState } from 'react';
import {
  Bell,
  Download,
  Eye,
  EyeOff,
  Lock,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { SyncStatusCard } from './SyncStatusCard';
import { DailyLogHistory } from './DailyLogHistory';

export const AutomationTab: React.FC = () => {
  const {
    currency,
    setCurrency,
    theme,
    toggleTheme,
    hideBalances,
    toggleHideBalances,
    autoRefreshEnabled,
    toggleAutoRefresh,
    priceAlerts,
    triggeredAlerts,
    setIsAlertsOpen,
    exportLocalDataJson,
    clearAllLocalData,
  } = useAppContext();

  const [confirmClear, setConfirmClear] = useState(false);

  const handleExportBackup = () => {
    const json = exportLocalDataJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `halalcrypto-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 5000);
      return;
    }
    clearAllLocalData();
    setConfirmClear(false);
  };

  return (
    <div className="space-y-6">
      {/* Luno-Inspired Profile, Security & Preferences Center */}
      <section className="luno-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#12326B] to-[#1D63DC] text-white flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-[#12326B] dark:text-white leading-tight">
                Profile, Security & Preferences
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Privacy controls, security posture, app preferences & data backup
              </p>
            </div>
          </div>

          <span className="luno-pill-emerald px-3 py-1 text-xs">
            <ShieldCheck className="w-3.5 h-3.5" />
            SC Malaysia SAC-7 • Spot Only
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Security & Privacy Card */}
          <div className="luno-recessed p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#12326B] dark:text-white">
                <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Security & Local Privacy Posture
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                Hardened
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <li>• Strict Content-Security-Policy (CSP) & HTTP security headers active</li>
              <li>• Runtime schema validation on all API feeds & browser storage</li>
              <li>• 100% client-side storage — zero passwords, servers, or trackers</li>
              <li>• Production dependency audit clean (0 known vulnerabilities)</li>
            </ul>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 dark:border-[#1E2F4D]">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs luno-btn-secondary"
              >
                <Download className="w-3.5 h-3.5 text-[#1D63DC] dark:text-[#60A5FA]" />
                Export JSON Backup
              </button>

              <button
                type="button"
                onClick={handleClearData}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  confirmClear
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-200 dark:border-rose-500/30 hover:bg-rose-100'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {confirmClear ? 'Tap Again to Confirm Reset' : 'Clear Local Data'}
              </button>
            </div>
          </div>

          {/* App Preferences Card */}
          <div className="luno-recessed p-4 space-y-3">
            <h2 className="text-sm font-bold text-[#12326B] dark:text-white">
              App Preferences
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Display Currency
                </span>
                <div className="inline-flex rounded-full bg-white dark:bg-[#111C33] p-0.5 border border-slate-200 dark:border-[#263B63]">
                  {(['MYR', 'USD'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCurrency(c)}
                      className={`px-3 py-1 rounded-full font-bold transition-colors ${
                        currency === c
                          ? 'bg-[#1D63DC] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Appearance Theme
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 luno-btn-secondary"
                >
                  {theme === 'light' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#60A5FA]" />
                      Dark Navy
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Portfolio Privacy Mode
                </span>
                <button
                  type="button"
                  onClick={toggleHideBalances}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 luno-btn-secondary"
                >
                  {hideBalances ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-[#1D63DC] dark:text-[#60A5FA]" />
                      Balances Hidden
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Balances Visible
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  60s Live Price Sync
                </span>
                <button
                  type="button"
                  onClick={toggleAutoRefresh}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 luno-btn-secondary"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#1D63DC] dark:text-[#60A5FA]" />
                  {autoRefreshEnabled ? 'Active (60s)' : 'Paused'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Spot Price Alerts
                </span>
                <button
                  type="button"
                  onClick={() => setIsAlertsOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 luno-btn-secondary"
                >
                  <Bell className="w-3.5 h-3.5 text-[#1D63DC] dark:text-[#60A5FA]" />
                  {priceAlerts.length} Saved
                  {triggeredAlerts.length > 0 && ` (${triggeredAlerts.length} Triggered)`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SyncStatusCard />
      <DailyLogHistory />
    </div>
  );
};

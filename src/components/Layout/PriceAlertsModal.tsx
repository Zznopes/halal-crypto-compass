import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { SHARIAH_ALLOWLIST } from '../../config/shariahAllowlist';
import type { AllowedCoinId, CurrencyCode } from '../../types/market';
import { formatDirectCurrency } from '../../utils/formatters';
import { CoinAvatar } from './CoinAvatar';

export const PriceAlertsModal: React.FC = () => {
  const {
    isAlertsOpen,
    setIsAlertsOpen,
    snapshot,
    currency,
    priceAlerts,
    triggeredAlerts,
    addPriceAlert,
    togglePriceAlert,
    deletePriceAlert,
  } = useAppContext();

  const [coinId, setCoinId] = useState<AllowedCoinId>('bitcoin');
  const [alertCurrency, setAlertCurrency] = useState<CurrencyCode>(currency);
  const [direction, setDirection] = useState<'above' | 'below'>('below');
  const [targetInput, setTargetInput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAlertCurrency(currency);
  }, [currency]);

  useEffect(() => {
    if (!isAlertsOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsAlertsOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isAlertsOpen, setIsAlertsOpen]);

  if (!isAlertsOpen) return null;

  const activeCoin =
    snapshot?.coins.find((c) => c.id === coinId) ?? snapshot?.coins[0];
  const liveSpot = activeCoin
    ? alertCurrency === 'MYR'
      ? activeCoin.priceMyr
      : activeCoin.priceUsd
    : 0;

  const triggeredIds = new Set(triggeredAlerts.map((a) => a.id));

  const applyPreset = (factor: number, dir: 'above' | 'below') => {
    if (liveSpot <= 0) return;
    setDirection(dir);
    const rounded = liveSpot >= 100 ? Number((liveSpot * factor).toFixed(2)) : Number((liveSpot * factor).toFixed(4));
    setTargetInput(String(rounded));
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(targetInput);
    if (!Number.isFinite(num) || num <= 0 || num > 1e12) {
      setError('Enter a valid positive target price.');
      return;
    }
    const ok = addPriceAlert({
      coinId,
      currency: alertCurrency,
      direction,
      targetPrice: num,
    });
    if (ok) {
      setTargetInput('');
    } else {
      setError('Could not save alert. Check your target price.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="price-alerts-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0A1224]/60 backdrop-blur-sm sm:p-4"
      onClick={() => setIsAlertsOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111C33] border border-slate-200 dark:border-[#1E2F4D] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#1E2F4D] bg-[#F4F6F9]/80 dark:bg-[#0D1629]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#1D63DC]/10 dark:bg-[#1D63DC]/20 text-[#1D63DC] dark:text-[#60A5FA] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="price-alerts-title"
                className="text-base font-bold text-slate-900 dark:text-white leading-tight"
              >
                Spot Price Alerts
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Saved locally for the 7 SC Malaysia SAC coins
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsAlertsOpen(false)}
            aria-label="Close price alerts"
            className="p-2 rounded-full text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-[#1E3156] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Add Alert Form */}
          <form onSubmit={handleSubmit} className="luno-recessed p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                Create New Alert
              </span>
              <div className="inline-flex rounded-full bg-white dark:bg-[#111C33] p-0.5 border border-slate-200 dark:border-[#263B63]">
                {(['MYR', 'USD'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAlertCurrency(c)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                      alertCurrency === c
                        ? 'bg-[#1D63DC] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* 7 SAC Coin Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {SHARIAH_ALLOWLIST.map((cfg) => {
                const active = cfg.id === coinId;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => {
                      setCoinId(cfg.id);
                      setError(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border transition-colors shrink-0 ${
                      active
                        ? 'bg-[#1D63DC] text-white border-[#1D63DC] font-semibold'
                        : 'bg-white dark:bg-[#111C33] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#263B63] hover:border-[#1D63DC]'
                    }`}
                  >
                    <CoinAvatar coinId={cfg.id} size="xs" />
                    <span>{cfg.symbol}</span>
                  </button>
                );
              })}
            </div>

            {/* Direction & Target Input */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5 grid grid-cols-2 rounded-xl bg-white dark:bg-[#111C33] p-1 border border-slate-200 dark:border-[#263B63]">
                <button
                  type="button"
                  onClick={() => setDirection('below')}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    direction === 'below'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Drops Below
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('above')}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    direction === 'above'
                      ? 'bg-[#1D63DC] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Rises Above
                </button>
              </div>

              <div className="sm:col-span-7 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  {alertCurrency === 'MYR' ? 'RM' : '$'}
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label="Alert target price"
                  placeholder={
                    liveSpot > 0
                      ? `Live: ${formatDirectCurrency(liveSpot, alertCurrency)}`
                      : 'Target price'
                  }
                  value={targetInput}
                  onChange={(e) => {
                    setTargetInput(e.target.value);
                    setError(null);
                  }}
                  className="w-full pl-10 pr-3 py-2 text-sm font-semibold tabular-nums luno-input"
                />
              </div>
            </div>

            {liveSpot > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Quick targets:
                </span>
                <button
                  type="button"
                  onClick={() => applyPreset(0.95, 'below')}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-[#111C33] border border-slate-200 dark:border-[#263B63] text-slate-700 dark:text-slate-200 hover:border-emerald-500"
                >
                  -5% Dip
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(0.9, 'below')}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-[#111C33] border border-slate-200 dark:border-[#263B63] text-slate-700 dark:text-slate-200 hover:border-emerald-500"
                >
                  -10% Dip
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(1.05, 'above')}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-[#111C33] border border-slate-200 dark:border-[#263B63] text-slate-700 dark:text-slate-200 hover:border-[#1D63DC]"
                >
                  +5% Rally
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(1.1, 'above')}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-[#111C33] border border-slate-200 dark:border-[#263B63] text-slate-700 dark:text-slate-200 hover:border-[#1D63DC]"
                >
                  +10% Rally
                </button>
              </div>
            )}

            {error && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm luno-btn-primary"
            >
              <Plus className="w-4 h-4" />
              Set Spot Alert
            </button>
          </form>

          {/* Existing Alerts */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active & Saved Alerts ({priceAlerts.length})
            </h3>

            {priceAlerts.length === 0 ? (
              <div className="luno-recessed border-dashed p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No spot alerts yet. Add a target above to get highlighted in-app when any
                of the 7 SAC coins crosses your price.
              </div>
            ) : (
              <div className="space-y-2">
                {priceAlerts.map((alert) => {
                  const cfg = SHARIAH_ALLOWLIST.find((c) => c.id === alert.coinId);
                  const coinData = snapshot?.coins.find((c) => c.id === alert.coinId);
                  const isTriggered = triggeredIds.has(alert.id);
                  const currentVal = coinData
                    ? alert.currency === 'MYR'
                      ? coinData.priceMyr
                      : coinData.priceUsd
                    : 0;

                  return (
                    <div
                      key={alert.id}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                        isTriggered
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40'
                          : 'bg-white dark:bg-[#0D1629] border-slate-200 dark:border-[#1E2F4D]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CoinAvatar coinId={alert.coinId} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {cfg?.symbol ?? alert.coinId.toUpperCase()}
                            </span>
                            <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                              {alert.direction === 'below' ? '≤' : '≥'}{' '}
                              <strong>
                                {formatDirectCurrency(alert.targetPrice, alert.currency)}
                              </strong>
                            </span>
                            {isTriggered && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                                <BellRing className="w-3 h-3" />
                                Triggered
                              </span>
                            )}
                          </div>
                          {currentVal > 0 && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              Live: {formatDirectCurrency(currentVal, alert.currency)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => togglePriceAlert(alert.id)}
                          aria-label={alert.enabled ? 'Disable alert' : 'Enable alert'}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                            alert.enabled
                              ? 'bg-[#EBF2FF] text-[#1D63DC] dark:bg-[#1D63DC]/25 dark:text-[#60A5FA]'
                              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {alert.enabled ? (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              On
                            </span>
                          ) : (
                            'Off'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePriceAlert(alert.id)}
                          aria-label="Delete alert"
                          className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Alerts are evaluated inside your browser whenever live 60-second spot prices
            refresh. No email, phone number, or external push server is required.
          </p>
        </div>
      </div>
    </div>
  );
};

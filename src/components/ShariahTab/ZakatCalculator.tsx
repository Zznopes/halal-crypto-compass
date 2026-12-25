import React, { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, Info } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency } from '../../utils/formatters';

const LS_GOLD_MYR_KEY = 'hcc_zakat_gold_myr_g';
const NISAB_GOLD_GRAMS = 85;
const ZAKAT_RATE = 0.025;

export const ZakatCalculator: React.FC = () => {
  const { currency, snapshot, zakatSyncedHoldingsMyr, clearZakatSync } =
    useAppContext();
  const usdToMyr = snapshot?.usdToMyr ?? 4.35;

  const [goldPriceMyrPerGram, setGoldPriceMyrPerGram] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(LS_GOLD_MYR_KEY));
      return Number.isFinite(saved) && saved > 0 && saved <= 10000 ? saved : 420;
    } catch {
      return 420;
    }
  });

  const [holdingsInput, setHoldingsInput] = useState<string>(() => {
    if (zakatSyncedHoldingsMyr !== null) {
      return currency === 'MYR'
        ? zakatSyncedHoldingsMyr.toFixed(2)
        : (zakatSyncedHoldingsMyr / usdToMyr).toFixed(2);
    }
    return currency === 'MYR' ? '40000' : '10000';
  });
  const [goldInput, setGoldInput] = useState<string>(() =>
    currency === 'MYR'
      ? String(goldPriceMyrPerGram)
      : (goldPriceMyrPerGram / usdToMyr).toFixed(2)
  );
  const [haulCompleted, setHaulCompleted] = useState<boolean>(true);

  useEffect(() => {
    if (currency === 'MYR') {
      setGoldInput(String(Math.round(goldPriceMyrPerGram * 100) / 100));
      setHoldingsInput(
        zakatSyncedHoldingsMyr !== null ? zakatSyncedHoldingsMyr.toFixed(2) : '40000'
      );
    } else {
      setGoldInput((goldPriceMyrPerGram / usdToMyr).toFixed(2));
      setHoldingsInput(
        zakatSyncedHoldingsMyr !== null
          ? (zakatSyncedHoldingsMyr / usdToMyr).toFixed(2)
          : '10000'
      );
    }
  }, [currency, usdToMyr, zakatSyncedHoldingsMyr]);

  const handleGoldChange = (val: string) => {
    setGoldInput(val);
    const num = Number(val);
    if (Number.isFinite(num) && num > 0 && num <= 10000) {
      const inMyr = currency === 'MYR' ? num : num * usdToMyr;
      setGoldPriceMyrPerGram(inMyr);
      try {
        localStorage.setItem(LS_GOLD_MYR_KEY, String(inMyr));
      } catch {
        // ignore
      }
    }
  };

  const holdings = Math.max(0, Math.min(1e12, Number(holdingsInput) || 0));
  const goldPerGramActive = Math.max(0, Math.min(10000, Number(goldInput) || 0));
  const nisabThreshold = NISAB_GOLD_GRAMS * goldPerGramActive;
  const meetsNisab = holdings >= nisabThreshold && nisabThreshold > 0;
  const isZakatDue = meetsNisab && haulCompleted;
  const estimatedZakat = isZakatDue ? holdings * ZAKAT_RATE : 0;

  return (
    <div
      id="zakat-calculator-section"
      className="luno-card p-5 sm:p-6 space-y-5 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base sm:text-lg font-bold text-[#12326B] dark:text-white">
              Crypto Zakat Estimator (2.5%)
            </h2>
            {zakatSyncedHoldingsMyr !== null && (
              <span className="luno-pill-emerald px-2.5 py-0.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Synced from Wallets
                <button
                  type="button"
                  onClick={clearZakatSync}
                  className="ml-1 underline hover:text-slate-900 dark:hover:text-white"
                >
                  Clear
                </button>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Based on the 85g Gold <em>Nisab</em> threshold and 1 Hijri lunar year (
            <em>Haul</em>) holding condition
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="zakat-holdings"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              Total Spot Crypto Value ({currency === 'MYR' ? 'MYR RM' : 'USD $'})
            </label>
            <input
              id="zakat-holdings"
              type="number"
              min="0"
              step="100"
              value={holdingsInput}
              onChange={(e) => setHoldingsInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-bold tabular-nums luno-input"
            />
          </div>

          <div>
            <label
              htmlFor="zakat-gold-price"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              24K Gold Price Per Gram ({currency === 'MYR' ? 'RM / g' : '$ / g'})
            </label>
            <input
              id="zakat-gold-price"
              type="number"
              min="1"
              step="1"
              value={goldInput}
              onChange={(e) => handleGoldChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-bold tabular-nums luno-input"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              85g Gold <em>Nisab</em> = 85 ×{' '}
              {formatDirectCurrency(goldPerGramActive, currency)} ={' '}
              <strong className="text-slate-800 dark:text-white">
                {formatDirectCurrency(nisabThreshold, currency)}
              </strong>
            </p>
          </div>

          <label className="flex items-start gap-2.5 p-3.5 luno-recessed cursor-pointer">
            <input
              type="checkbox"
              checked={haulCompleted}
              onChange={(e) => setHaulCompleted(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 accent-emerald-600"
            />
            <span className="text-xs text-slate-700 dark:text-slate-200">
              <strong>Haul Condition Met:</strong> Wealth held above <em>Nisab</em> for{' '}
              <strong>1 full Hijri lunar year</strong> (354 days).
            </span>
          </label>
        </div>

        <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Estimated Zakat Assessment
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                isZakatDue
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-[#1E2F4D] dark:text-slate-200'
              }`}
            >
              {isZakatDue
                ? 'Zakat Applicable'
                : !haulCompleted
                ? 'Haul Not Complete'
                : 'Below Nisab'}
            </span>
          </div>

          <div className="space-y-2 text-xs tabular-nums">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Net Crypto Holdings:</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatDirectCurrency(holdings, currency)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>85g Gold Nisab Threshold:</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatDirectCurrency(nisabThreshold, currency)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Zakat Rate:</span>
              <span className="font-bold text-slate-900 dark:text-white">2.5%</span>
            </div>
          </div>

          <div className="pt-3 border-t border-emerald-200/80 dark:border-emerald-500/30 flex items-baseline justify-between">
            <span className="text-sm font-bold text-slate-800 dark:text-white">
              Estimated Zakat Due:
            </span>
            <span className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {formatDirectCurrency(estimatedZakat, currency)}
            </span>
          </div>

          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 pt-1">
            <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Official annual <em>Nisab</em> rates vary slightly by state. Confirm your
              final calculation with your local Zakat authority (e.g.,{' '}
              <strong>PPZ-MAIWP, Lembaga Zakat Selangor, MAIK, or MAIPk</strong>).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

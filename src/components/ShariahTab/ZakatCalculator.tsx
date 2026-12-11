import React, { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, Info } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { formatDirectCurrency } from '../../utils/formatters';

const LS_GOLD_MYR_KEY = 'hcc_zakat_gold_myr_g';
const NISAB_GOLD_GRAMS = 85;
const ZAKAT_RATE = 0.025; // 2.5%

export const ZakatCalculator: React.FC = () => {
  const {
    currency,
    snapshot,
    zakatSyncedHoldingsMyr,
    clearZakatSync,
  } = useAppContext();
  const usdToMyr = snapshot?.usdToMyr ?? 4.35;

  // Store base gold price in MYR/gram so switching MYR <-> USD stays consistent
  const [goldPriceMyrPerGram, setGoldPriceMyrPerGram] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(LS_GOLD_MYR_KEY));
      return Number.isFinite(saved) && saved > 0 ? saved : 420;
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
    if (Number.isFinite(num) && num > 0) {
      const inMyr = currency === 'MYR' ? num : num * usdToMyr;
      setGoldPriceMyrPerGram(inMyr);
      try {
        localStorage.setItem(LS_GOLD_MYR_KEY, String(inMyr));
      } catch {
        // ignore
      }
    }
  };

  const holdings = Math.max(0, Number(holdingsInput) || 0);
  const goldPerGramActive = Math.max(0, Number(goldInput) || 0);
  const nisabThreshold = NISAB_GOLD_GRAMS * goldPerGramActive;
  const meetsNisab = holdings >= nisabThreshold && nisabThreshold > 0;
  const isZakatDue = meetsNisab && haulCompleted;
  const estimatedZakat = isZakatDue ? holdings * ZAKAT_RATE : 0;

  return (
    <div
      id="zakat-calculator-section"
      className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5 scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Interactive Educational Crypto Zakat Estimator (2.5%)
            </h2>
            {zakatSyncedHoldingsMyr !== null && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Synced from Buy Calculator Portfolio
                <button
                  type="button"
                  onClick={clearZakatSync}
                  className="ml-1 underline hover:text-emerald-950 dark:hover:text-white"
                >
                  Clear
                </button>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Estimates Zakat obligation based on the 85g Gold <em>Nisab</em> standard and 1
            Hijri lunar year (<em>Haul</em>) holding condition
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Inputs */}
        <div className="space-y-4">
          <div>
            <label
              htmlFor="zakat-holdings"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Total Spot Crypto Market Value ({currency === 'MYR' ? 'MYR RM' : 'USD $'})
            </label>
            <input
              id="zakat-holdings"
              type="number"
              min="0"
              step="100"
              value={holdingsInput}
              onChange={(e) => setHoldingsInput(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="zakat-gold-price"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              24K Gold Price Per Gram ({currency === 'MYR' ? 'RM / gram' : '$ / gram'}) —
              Editable
            </label>
            <input
              id="zakat-gold-price"
              type="number"
              min="1"
              step="1"
              value={goldInput}
              onChange={(e) => handleGoldChange(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              85g Gold <em>Nisab</em> Threshold = 85 ×{' '}
              {formatDirectCurrency(goldPerGramActive, currency)} ={' '}
              <strong>{formatDirectCurrency(nisabThreshold, currency)}</strong>
            </p>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={haulCompleted}
              onChange={(e) => setHaulCompleted(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300">
              <strong>Haul Condition Met:</strong> This Zakatable digital asset wealth has
              been held above <em>Nisab</em> for <strong>1 full Hijri lunar year</strong>{' '}
              (354 days).
            </span>
          </label>
        </div>

        {/* Result Box */}
        <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              Estimated Zakat Assessment
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isZakatDue
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {isZakatDue
                ? 'Above Nisab & Haul — Zakat Applicable'
                : !haulCompleted
                ? 'Haul (< 1 Lunar Year) Not Yet Complete'
                : 'Below 85g Gold Nisab Threshold'}
            </span>
          </div>

          <div className="space-y-2 text-xs tabular-nums">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Net Crypto Holdings Evaluated:</span>
              <span className="font-semibold">
                {formatDirectCurrency(holdings, currency)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>85g Gold Nisab Threshold:</span>
              <span className="font-semibold">
                {formatDirectCurrency(nisabThreshold, currency)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Zakat Rate (Urud al-Tijarah / Liquid Wealth):</span>
              <span className="font-semibold">2.5%</span>
            </div>
          </div>

          <div className="pt-3 border-t border-emerald-200/80 dark:border-emerald-800/60 flex items-baseline justify-between">
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Estimated 2.5% Zakat Due:
            </span>
            <span className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {formatDirectCurrency(estimatedZakat, currency)}
            </span>
          </div>

          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 pt-1">
            <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Important Guidance:</strong> Official annual <em>Nisab</em> rates
              vary slightly by jurisdiction and calculation method (<em>Uruf</em>). Please
              confirm your final Zakat calculation and combine other liquid Zakatable
              assets with your local state Zakat authority (such as{' '}
              <strong>PPZ-MAIWP, Lembaga Zakat Selangor, MAIK, or MAIPk</strong>).
            </span>
          </div>
          {isZakatDue && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Purifying wealth through Zakat fosters ethical stewardship (<em>Mal</em>).
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

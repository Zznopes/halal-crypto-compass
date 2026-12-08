import React, { useEffect, useState } from 'react';
import { CheckSquare, RotateCcw, ShieldCheck } from 'lucide-react';
import { BUFFETT_SHARIAH_CHECKLIST_ITEMS } from '../../data/academyContent';

const LS_CHECKLIST_KEY = 'hcc_checklist_v1';

export const BuffettChecklist: React.FC = () => {
  const [checked, setChecked] = useState<boolean[]>(() => {
    try {
      const raw = localStorage.getItem(LS_CHECKLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(parsed) &&
          parsed.length === BUFFETT_SHARIAH_CHECKLIST_ITEMS.length
        ) {
          return parsed.map(Boolean);
        }
      }
    } catch {
      // ignore
    }
    return Array(BUFFETT_SHARIAH_CHECKLIST_ITEMS.length).fill(false);
  });

  useEffect(() => {
    try {
      localStorage.setItem(LS_CHECKLIST_KEY, JSON.stringify(checked));
    } catch {
      // ignore
    }
  }, [checked]);

  const completedCount = checked.filter(Boolean).length;

  let badgeLabel = '0–6: Pause & Review';
  let badgeClass =
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
  if (completedCount === 10) {
    badgeLabel = '10/10: Disciplined Investor Ready';
    badgeClass =
      'bg-emerald-600 text-white border-emerald-600 shadow-sm';
  } else if (completedCount >= 7) {
    badgeLabel = `${completedCount}/10: Almost Ready`;
    badgeClass =
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  } else {
    badgeLabel = `${completedCount}/10: Pause & Review`;
  }

  const toggleIndex = (idx: number) => {
    setChecked((prev) => prev.map((val, i) => (i === idx ? !val : val)));
  };

  const resetAll = () => {
    setChecked(Array(BUFFETT_SHARIAH_CHECKLIST_ITEMS.length).fill(false));
  };

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
            <CheckSquare className="w-4 h-4" />
            Interactive Tool 3 • 10-Point Pre-Buy Buffett & Shariah Checklist
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Complete Every Gate Before Placing Any Spot Order
          </h4>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border tabular-nums ${badgeClass}`}
          >
            {badgeLabel}
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Checklist
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full transition-all rounded-full ${
            completedCount === 10
              ? 'bg-emerald-600'
              : completedCount >= 7
              ? 'bg-amber-500'
              : 'bg-rose-500'
          }`}
          style={{ width: `${(completedCount / 10) * 100}%` }}
        />
      </div>

      {/* 10 Checkboxes */}
      <div className="space-y-2">
        {BUFFETT_SHARIAH_CHECKLIST_ITEMS.map((itemText, idx) => {
          const isChecked = checked[idx];
          return (
            <label
              key={idx}
              className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                isChecked
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-emerald-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleIndex(idx)}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0"
              />
              <span
                className={`text-xs sm:text-sm leading-relaxed ${
                  isChecked
                    ? 'text-slate-900 dark:text-white font-medium'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {itemText}
              </span>
            </label>
          );
        })}
      </div>

      {completedCount === 10 && (
        <div className="rounded-xl bg-emerald-600 text-white p-3.5 flex items-center gap-2.5 text-xs font-semibold">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <span>
            10/10 Verified! You are acting as a calm, Shariah-compliant value investor—not
            an emotional speculator.
          </span>
        </div>
      )}
    </div>
  );
};

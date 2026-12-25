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
    'bg-rose-500/15 text-rose-700 border-rose-500/40 dark:text-rose-400';
  if (completedCount === 10) {
    badgeLabel = '10/10: Disciplined Investor Ready';
    badgeClass =
      'bg-[#1D63DC] text-white border-[#1D63DC]';
  } else if (completedCount >= 7) {
    badgeLabel = `${completedCount}/10: Almost Ready`;
    badgeClass =
      'bg-amber-500/15 text-amber-700 border-amber-500/40 dark:text-amber-300';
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
    <div className="nv-recessed p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 nv-kicker mb-1">
            <CheckSquare className="w-4 h-4" />
            Interactive Tool 3 • 10-Point Pre-Buy Buffett & Shariah Checklist
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Complete Every Gate Before Placing Any Spot Order
          </h4>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border tabular-nums ${badgeClass}`}
          >
            {badgeLabel}
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs nv-btn-secondary"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Checklist
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-200 dark:bg-[#0D1629] overflow-hidden">
        <div
          className={`h-full transition-all ${
            completedCount === 10
              ? 'bg-[#1D63DC]'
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
              className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                isChecked
                  ? 'bg-[#EBF2FF]/70 dark:bg-[#1D63DC]/15 border-blue-200 dark:border-[#1D63DC]/40'
                  : 'nv-panel hover:border-blue-300 dark:border-[#1D63DC]/50'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleIndex(idx)}
                className="mt-0.5 w-4 h-4 rounded-lg border-slate-300 dark:border-[#263B63] accent-[#1D63DC] shrink-0"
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
        <div className="rounded-lg bg-[#1D63DC] text-white p-3.5 flex items-center gap-2.5 text-xs font-bold">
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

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
    'bg-rose-500/15 text-rose-700 border-rose-500/40 dark:text-[#FF6B6B]';
  if (completedCount === 10) {
    badgeLabel = '10/10: Disciplined Investor Ready';
    badgeClass =
      'bg-[#76B900] text-[#0B0B0B] border-[#76B900]';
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
          <h4 className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]">
            Complete Every Gate Before Placing Any Spot Order
          </h4>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-sm text-xs font-mono font-bold border tabular-nums ${badgeClass}`}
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
      <div className="w-full h-2 bg-slate-200 dark:bg-[#141414] overflow-hidden">
        <div
          className={`h-full transition-all ${
            completedCount === 10
              ? 'bg-[#76B900]'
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
              className={`flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-colors ${
                isChecked
                  ? 'bg-[#76B900]/10 border-[#76B900]/50'
                  : 'nv-panel hover:border-[#76B900]/60'
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleIndex(idx)}
                className="mt-0.5 w-4 h-4 rounded-sm border-slate-300 dark:border-[#444444] accent-[#76B900] shrink-0"
              />
              <span
                className={`text-xs sm:text-sm leading-relaxed ${
                  isChecked
                    ? 'text-slate-900 dark:text-[#F2F2F2] font-medium'
                    : 'text-slate-700 dark:text-[#C5C5C5]'
                }`}
              >
                {itemText}
              </span>
            </label>
          );
        })}
      </div>

      {completedCount === 10 && (
        <div className="rounded-sm bg-[#76B900] text-[#0B0B0B] p-3.5 flex items-center gap-2.5 text-xs font-bold">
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

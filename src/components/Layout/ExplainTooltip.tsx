import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { GLOSSARY } from '../../data/glossary';

interface ExplainTooltipProps {
  termKey: keyof typeof GLOSSARY;
  label?: string;
}

export const ExplainTooltip: React.FC<ExplainTooltipProps> = ({ termKey, label }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const entry = GLOSSARY[termKey];

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (!entry) return null;

  return (
    <span ref={containerRef} className="relative inline-flex items-center align-middle">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={`Explain ${label || entry.term}`}
        aria-expanded={open}
        title={`What is ${entry.term}?`}
        className="ml-1 inline-flex items-center justify-center rounded-sm p-0.5 text-slate-400 hover:text-[#4D7C0F] dark:text-[#8E8E8E] dark:hover:text-[#76B900] focus:outline-none focus:ring-1 focus:ring-[#76B900] transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div
          role="dialog"
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-x-4 top-24 sm:absolute sm:inset-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-full sm:mb-2 z-50 sm:w-72 rounded bg-white dark:bg-[#1B1B1B] border border-slate-300 dark:border-[#3C3C3C] p-3.5 text-left"
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <p className="text-xs font-bold text-[#4D7C0F] dark:text-[#76B900]">
                {entry.term}
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-[#9A9A9A]">
                {entry.shortTitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close explanation"
              className="text-slate-400 hover:text-slate-700 dark:hover:text-[#F2F2F2] p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-[#C8C8C8] font-normal">
            {entry.explanation}
          </p>
        </div>
      )}
    </span>
  );
};

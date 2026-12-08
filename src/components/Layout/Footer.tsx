import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { setIsAboutOpen } = useAppContext();

  return (
    <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4">
          <ShieldAlert className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <strong className="text-slate-800 dark:text-slate-100">
              Educational Disclaimer:
            </strong>{' '}
            All market data, technical indicators, DCA zone scores, and educational
            modules are for informational and educational purposes only and do not
            constitute licensed financial advice or a formal religious fatwa. Users must
            verify ongoing Shariah compliance with official regulatory lists (such as the
            Securities Commission Malaysia SAC) and consult qualified advisors before
            investing.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>
            HalalCrypto Compass • Strict 7-Coin Shariah Allowlist • Spot Ownership Only
            (Zero Leverage / Zero Riba)
          </p>
          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            About & Methodology
          </button>
        </div>
      </div>
    </footer>
  );
};

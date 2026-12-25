import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { setIsAboutOpen } = useAppContext();

  return (
    <footer className="mt-8 border-t border-slate-200 dark:border-[#1E2F4D] bg-white dark:bg-[#0E182D]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 space-y-3">
        <div className="flex items-start gap-3 luno-recessed p-4 border-l-4 border-l-[#1D63DC]">
          <ShieldAlert className="w-4 h-4 text-[#1D63DC] dark:text-[#60A5FA] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">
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
            HalalCrypto Compass • Strict 7-Coin SC Malaysia SAC Allowlist • Spot Ownership
            Only (Zero Leverage / Zero Riba)
          </p>
          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            className="font-semibold text-[#1D63DC] dark:text-[#60A5FA] hover:underline"
          >
            About & Methodology
          </button>
        </div>
      </div>
    </footer>
  );
};

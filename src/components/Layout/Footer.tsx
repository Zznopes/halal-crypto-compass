import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { setIsAboutOpen } = useAppContext();

  return (
    <footer className="mt-8 border-t border-slate-300 dark:border-[#2A2A2A] bg-white dark:bg-[#141414]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-3">
        <div className="flex items-start gap-3 nv-recessed p-3.5 border-l-[3px] border-l-[#76B900]">
          <ShieldAlert className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-slate-600 dark:text-[#B5B5B5]">
            <strong className="text-slate-900 dark:text-[#F2F2F2]">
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

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#8A8A8A]">
          <p className="font-mono text-[11px]">
            HalalCrypto Compass • Strict 7-Coin Shariah Allowlist • Spot Ownership Only
            (Zero Leverage / Zero Riba)
          </p>
          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            className="font-semibold text-[#4D7C0F] dark:text-[#76B900] hover:underline"
          >
            About & Methodology
          </button>
        </div>
      </div>
    </footer>
  );
};

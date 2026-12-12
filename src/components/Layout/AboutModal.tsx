import React from 'react';
import { CheckCircle2, Compass, ShieldAlert, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export const AboutModal: React.FC = () => {
  const { isAboutOpen, setIsAboutOpen } = useAppContext();

  if (!isAboutOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={() => setIsAboutOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl nv-panel overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#333333] bg-slate-50 dark:bg-[#1B1B1B]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-sm bg-[#76B900] text-[#0B0B0B] flex items-center justify-center">
              <Compass className="w-4 h-4 stroke-[2.4]" />
            </div>
            <h2
              id="about-modal-title"
              className="text-base font-bold text-slate-900 dark:text-[#F2F2F2]"
            >
              About HalalCrypto Compass
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsAboutOpen(false)}
            aria-label="Close modal"
            className="p-1.5 rounded-sm text-slate-500 hover:text-slate-900 dark:text-[#8E8E8E] dark:hover:text-[#F2F2F2] hover:bg-slate-200 dark:hover:bg-[#2E2E2E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-600 dark:text-[#C4C4C4]">
          <p>
            <strong className="text-slate-900 dark:text-[#F2F2F2]">
              HalalCrypto Compass
            </strong>{' '}
            is an automated daily Shariah-compliant digital asset intelligence and
            value-investing education platform built for disciplined long-term investors.
          </p>

          <div className="space-y-2">
            <h3 className="nv-kicker">
              Non-Negotiable Guardrails
            </h3>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 dark:text-[#F2F2F2]">
                    Strict 7-Coin Allowlist:
                  </strong>{' '}
                  Tracks only BTC, ETH, SOL, XRP, ADA, LINK, and LTC aligned with
                  Securities Commission Malaysia Shariah Advisory Council (SAC) rulings.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 dark:text-[#F2F2F2]">
                    Spot Ownership Only:
                  </strong>{' '}
                  Zero leverage, zero margin, zero perpetual futures, zero interest-bearing
                  (<em>riba</em>) lending pools, and zero meme or gambling tokens.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 dark:text-[#F2F2F2]">
                    Transparent Math & Timeless Education:
                  </strong>{' '}
                  Combines non-black-box technical indicators with Benjamin Graham and
                  Warren Buffett value-investing principles.
                </span>
              </li>
            </ul>
          </div>

          <div className="nv-recessed border-l-[3px] border-l-amber-500 p-4">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-slate-700 dark:text-[#C8C8C8]">
                <p className="font-bold text-slate-900 dark:text-[#F2F2F2] mb-1">
                  Educational Disclaimer
                </p>
                <p>
                  All market data, technical indicators, DCA zone scores, and educational
                  modules are for informational and educational purposes only and do not
                  constitute licensed financial advice or a formal religious fatwa. Users
                  must verify ongoing Shariah compliance with official regulatory lists
                  (such as the Securities Commission Malaysia SAC) and consult qualified
                  advisors before investing.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 dark:border-[#333333] bg-slate-50 dark:bg-[#1B1B1B] flex justify-end">
          <button
            type="button"
            onClick={() => setIsAboutOpen(false)}
            className="px-4 py-2 text-xs nv-btn-primary"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};

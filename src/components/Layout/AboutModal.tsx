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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 backdrop-blur-sm p-4"
      onClick={() => setIsAboutOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl luno-card overflow-hidden max-h-[90vh] flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#1E2F4D] bg-[#F4F6F9]/80 dark:bg-[#0D1629]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#12326B] to-[#1D63DC] text-white flex items-center justify-center">
              <Compass className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h2
              id="about-modal-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              About HalalCrypto Compass
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsAboutOpen(false)}
            aria-label="Close modal"
            className="p-2 rounded-full text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-[#1E3156]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <p>
            <strong className="text-slate-900 dark:text-white">
              HalalCrypto Compass
            </strong>{' '}
            is an automated daily Shariah-compliant digital asset intelligence and
            value-investing education platform designed for calm, disciplined long-term
            investors.
          </p>

          <div className="space-y-2">
            <h3 className="luno-kicker">Non-Negotiable Guardrails</h3>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 dark:text-white">
                    Strict 7-Coin Allowlist:
                  </strong>{' '}
                  Tracks only BTC, ETH, SOL, XRP, ADA, LINK, and LTC aligned with
                  Securities Commission Malaysia Shariah Advisory Council (SAC) rulings.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 dark:text-white">
                    Spot Ownership Only:
                  </strong>{' '}
                  Zero leverage, zero margin, zero perpetual futures, zero interest-bearing
                  (<em>riba</em>) lending or staking APY calculators, and zero meme or
                  gambling tokens.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900 dark:text-white">
                    Client-Side Privacy & Hardened Security:
                  </strong>{' '}
                  Strict Content-Security-Policy, runtime input sanitization, and 100%
                  local browser storage — zero user accounts or tracking servers.
                </span>
              </li>
            </ul>
          </div>

          <div className="luno-recessed border-l-4 border-l-amber-500 p-4">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <p className="font-bold text-slate-900 dark:text-white mb-1">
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

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-[#1E2F4D] bg-[#F4F6F9]/80 dark:bg-[#0D1629] flex justify-end">
          <button
            type="button"
            onClick={() => setIsAboutOpen(false)}
            className="px-5 py-2 text-xs luno-btn-primary"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};

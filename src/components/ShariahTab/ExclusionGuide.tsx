import React from 'react';
import { Ban, Dice5, EyeOff, Percent } from 'lucide-react';
import { EXPLICITLY_BLOCKED_EXAMPLES } from '../../config/shariahAllowlist';

export const ExclusionGuide: React.FC = () => {
  const pillars = [
    {
      icon: <Percent className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
      title: '1. Riba (Interest, Usury & Lending Yields)',
      arabic: 'الربا',
      description:
        'Any protocol or exchange product whose primary mechanism is lending or borrowing assets for predetermined or variable interest is strictly prohibited under Shariah.',
      blockedExamples: `Blocked Tokens & Features: ${EXPLICITLY_BLOCKED_EXAMPLES.ribaAndLending.join(
        ', '
      )}, margin borrowing, crypto savings/APY lending accounts.`,
    },
    {
      icon: <EyeOff className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
      title: '2. Gharar (Excessive Uncertainty & Derivatives)',
      arabic: 'الغرر',
      description:
        'Contracts where you never take actual spot possession (Qabd) of the underlying digital asset, or tokens with opaque governance, anonymous hidden mint keys, or unverified auditability.',
      blockedExamples: `Blocked Instruments: Perpetual futures, options, CFDs, short-selling, leveraged tokens, and unverified/privacy coins (${EXPLICITLY_BLOCKED_EXAMPLES.privacyAndUnverified.join(
        ', '
      )}).`,
    },
    {
      icon: <Dice5 className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
      title: '3. Maysir (Gambling & Zero-Utility Meme Hype)',
      arabic: 'الميسر',
      description:
        'Zero-utility meme coins, casino/betting tokens, and high-leverage day-trading rely on pure luck and greater-fool speculation rather than genuine technological or payment utility.',
      blockedExamples: `Blocked Tokens: ${EXPLICITLY_BLOCKED_EXAMPLES.memeAndGambling.join(
        ', '
      )}, pump-and-dump presales, casino tokens.`,
    },
    {
      icon: <Ban className="w-5 h-5 text-slate-700 dark:text-slate-300" />,
      title: '4. Prohibited Core Industries',
      arabic: 'المحرمات',
      description:
        'Digital tokens powering conventional interest-based banking, gambling platforms, adult entertainment, alcohol, or deceptive schemes fail primary business-activity screening immediately.',
      blockedExamples:
        'HalalCrypto Compass hard-codes these exclusions in code so non-compliant coins can never enter your watchlist.',
    },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
      <div>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          What We Block & Why — Shariah Exclusion Framework
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Understanding the 4 Islamic finance guardrails that protect investors from both
          spiritual compromise and financial ruin
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pillars.map((p) => (
          <div
            key={p.title}
            className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {p.icon}
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {p.title}
                </h3>
              </div>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {p.arabic}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {p.description}
            </p>
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] font-medium text-rose-700 dark:text-rose-300">
              {p.blockedExamples}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

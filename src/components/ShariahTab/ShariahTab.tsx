import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { ComplianceTable } from './ComplianceTable';
import { ExclusionGuide } from './ExclusionGuide';
import { ZakatCalculator } from './ZakatCalculator';

export const ShariahTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Compliance Scope Banner */}
      <div className="luno-card border-l-4 border-l-emerald-500 p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <h1 className="text-sm sm:text-base font-extrabold text-[#12326B] dark:text-white">
            Shariah Compliance Scope — Spot Ownership on Regulated Platforms Only
          </h1>
          <p>
            Shariah compliance for the 7 digital assets below applies strictly to{' '}
            <strong className="text-slate-900 dark:text-white">
              spot ownership and spot trading on regulated platforms
            </strong>{' '}
            (such as Securities Commission Malaysia-regulated Digital Asset Exchange / DAX
            operators). It does <strong className="text-slate-900 dark:text-white">not</strong>{' '}
            cover margin trading, perpetual futures, options, short-selling, or
            interest-bearing (<em>riba</em>) lending/staking APY pools.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            <strong className="text-slate-700 dark:text-slate-200">
              Periodic Verification Reminder:
            </strong>{' '}
            SC Malaysia requires DAX operators offering Shariah-compliant digital
            currencies to maintain active Shariah Advisory Council (SAC) endorsement
            (effective <strong>30 March 2026</strong>).
          </p>
        </div>
      </div>

      <ComplianceTable />
      <ExclusionGuide />
      <ZakatCalculator />
    </div>
  );
};

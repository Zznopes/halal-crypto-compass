import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { ComplianceTable } from './ComplianceTable';
import { ExclusionGuide } from './ExclusionGuide';
import { ZakatCalculator } from './ZakatCalculator';

export const ShariahTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Important Regulatory & Spot-Only Compliance Banner */}
      <div className="rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 p-5 shadow-sm flex items-start gap-3.5">
        <ShieldAlert className="w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <h1 className="text-sm sm:text-base font-bold text-emerald-900 dark:text-emerald-300">
            Important Shariah Compliance Scope — Spot Ownership on Regulated Platforms Only
          </h1>
          <p>
            Shariah compliance for the 7 digital assets below applies strictly to{' '}
            <strong>spot ownership and spot trading on regulated platforms</strong> (such
            as Securities Commission Malaysia-regulated Digital Asset Exchange / DAX
            operators). It does <strong>not</strong> cover margin trading, perpetual
            futures, options, short-selling, or interest-bearing (<em>riba</em>) lending
            pools.
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            <strong>Periodic Regulatory Verification Reminder:</strong> Investors must
            verify ongoing regulatory updates periodically—SC Malaysia requires DAX
            operators offering Shariah-compliant digital currencies to maintain active
            Shariah Advisory Council (SAC) endorsement (effective{' '}
            <strong>30 March 2026</strong>).
          </p>
        </div>
      </div>

      <ComplianceTable />
      <ExclusionGuide />
      <ZakatCalculator />
    </div>
  );
};

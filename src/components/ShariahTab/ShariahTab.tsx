import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { ComplianceTable } from './ComplianceTable';
import { ExclusionGuide } from './ExclusionGuide';
import { ZakatCalculator } from './ZakatCalculator';

export const ShariahTab: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Important Regulatory & Spot-Only Compliance Banner */}
      <div className="nv-panel border-l-[3px] border-l-[#76B900] dark:bg-gradient-to-r dark:from-[#76B900]/[0.07] dark:to-[#242424] p-5 flex items-start gap-3.5">
        <ShieldAlert className="w-6 h-6 text-[#4D7C0F] dark:text-[#76B900] shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-[#D4D4D4] leading-relaxed">
          <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-[#F2F2F2]">
            Important Shariah Compliance Scope — Spot Ownership on Regulated Platforms Only
          </h1>
          <p>
            Shariah compliance for the 7 digital assets below applies strictly to{' '}
            <strong className="text-slate-900 dark:text-[#F2F2F2]">
              spot ownership and spot trading on regulated platforms
            </strong>{' '}
            (such as Securities Commission Malaysia-regulated Digital Asset Exchange / DAX
            operators). It does <strong className="text-slate-900 dark:text-[#F2F2F2]">not</strong>{' '}
            cover margin trading, perpetual futures, options, short-selling, or
            interest-bearing (<em>riba</em>) lending pools.
          </p>
          <p className="text-xs text-slate-600 dark:text-[#A3A3A3]">
            <strong className="text-slate-800 dark:text-[#E5E5E5]">
              Periodic Regulatory Verification Reminder:
            </strong>{' '}
            Investors must verify ongoing regulatory updates periodically—SC Malaysia
            requires DAX operators offering Shariah-compliant digital currencies to
            maintain active Shariah Advisory Council (SAC) endorsement (effective{' '}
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

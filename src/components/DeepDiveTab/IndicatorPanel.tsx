import React from 'react';
import { useAppContext } from '../../context/AppContext';
import type { CoinAnalysis } from '../../types/market';
import {
  formatCurrency,
  formatNumberCompact,
  formatSignedPct,
} from '../../utils/formatters';
import { ExplainTooltip } from '../Layout/ExplainTooltip';

interface IndicatorPanelProps {
  coin: CoinAnalysis;
}

export const IndicatorPanel: React.FC<IndicatorPanelProps> = ({ coin }) => {
  const { currency, snapshot } = useAppContext();
  const usdToMyr = snapshot?.usdToMyr ?? 4.35;

  const rsi = Math.max(0, Math.min(100, coin.indicators.rsi14));

  const ladderRows = [
    {
      tag: 'R2',
      label: 'Resistance 2 (90-Day High)',
      usd: coin.indicators.resistance2Usd,
      tone: 'text-rose-700 dark:text-[#FF6B6B] bg-rose-500/10 border border-rose-500/25',
    },
    {
      tag: 'R1',
      label: 'Resistance 1 (30-Day High)',
      usd: coin.indicators.resistance1Usd,
      tone: 'text-rose-700 dark:text-[#FF6B6B] bg-rose-500/[0.06] border border-rose-500/20',
    },
    {
      tag: 'SPOT',
      label: 'Current Live Spot Price',
      usd: coin.priceUsd,
      tone: 'text-slate-900 dark:text-[#F2F2F2] bg-slate-200/80 dark:bg-[#181818] border border-slate-300 dark:border-[#3C3C3C] font-bold',
      isCurrent: true,
    },
    {
      tag: 'S1',
      label: 'Support 1 (30-Day Floor)',
      usd: coin.indicators.support1Usd,
      tone: 'text-[#4D7C0F] dark:text-[#8CE000] bg-[#76B900]/[0.08] border border-[#76B900]/25',
    },
    {
      tag: 'S2',
      label: 'Support 2 (90-Day Floor)',
      usd: coin.indicators.support2Usd,
      tone: 'text-[#4D7C0F] dark:text-[#8CE000] bg-[#76B900]/15 border border-[#76B900]/35',
    },
  ];

  const supplyPct =
    coin.maxSupply && coin.maxSupply > 0
      ? Math.min(100, (coin.circulatingSupply / coin.maxSupply) * 100)
      : null;

  const liquidityRatio =
    coin.marketCapUsd > 0 ? (coin.volume24hUsd / coin.marketCapUsd) * 100 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1. RSI-14 & Moving Averages Card */}
      <div className="nv-panel p-5 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <h3 className="text-sm font-bold text-slate-900 dark:text-[#F2F2F2]">
                Momentum (RSI-14)
              </h3>
              <ExplainTooltip termKey="rsi14" />
            </div>
            <span className="text-lg font-extrabold font-mono text-slate-900 dark:text-[#F2F2F2] tabular-nums">
              {rsi.toFixed(1)}
            </span>
          </div>

          <p className="text-xs font-semibold text-[#4D7C0F] dark:text-[#8CE000] mb-3">
            {coin.indicators.rsiLabel}
          </p>

          {/* Visual Spectrum Bar */}
          <div className="space-y-1.5">
            <div className="relative h-3 w-full overflow-hidden flex bg-slate-200 dark:bg-[#181818]">
              <div
                className="h-full bg-[#76B900]/80"
                style={{ width: '30%' }}
                title="Oversold (<30)"
              />
              <div
                className="h-full bg-slate-300 dark:bg-[#3A3A3A]"
                style={{ width: '40%' }}
                title="Neutral (30-70)"
              />
              <div
                className="h-full bg-rose-500/80"
                style={{ width: '30%' }}
                title="Overbought (>70)"
              />
              {/* Pointer */}
              <div
                className="absolute top-0 bottom-0 w-1.5 -ml-0.5 bg-slate-900 dark:bg-white ring-1 ring-white dark:ring-[#111111]"
                style={{ left: `${rsi}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono font-medium text-slate-500 dark:text-[#8A8A8A] tabular-nums">
              <span>0 OVERSOLD</span>
              <span>30</span>
              <span>50</span>
              <span>70</span>
              <span>100 OVERBOUGHT</span>
            </div>
          </div>
        </div>

        {/* Moving Averages Summary */}
        <div className="pt-3 border-t border-slate-200 dark:border-[#303030] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-[#9A9A9A] inline-flex items-center">
              SMA 20 (Short) <ExplainTooltip termKey="sma20" />
            </span>
            <span className="font-mono font-semibold text-slate-800 dark:text-[#F2F2F2] tabular-nums">
              {formatCurrency(coin.indicators.sma20, currency, usdToMyr)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-[#9A9A9A] inline-flex items-center">
              SMA 50 (Medium) <ExplainTooltip termKey="sma50" />
            </span>
            <span className="font-mono font-semibold text-slate-800 dark:text-[#F2F2F2] tabular-nums">
              {formatCurrency(coin.indicators.sma50, currency, usdToMyr)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-[#9A9A9A] inline-flex items-center">
              SMA 200 (Long-Term) <ExplainTooltip termKey="sma200" />
            </span>
            <span className="font-mono font-semibold text-slate-800 dark:text-[#F2F2F2] tabular-nums">
              {formatCurrency(coin.indicators.sma200, currency, usdToMyr)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Support & Resistance Price Ladder */}
      <div className="nv-panel p-5">
        <div className="flex items-center mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-[#F2F2F2]">
            Support & Resistance Ladder
          </h3>
          <ExplainTooltip termKey="supportResistance" />
        </div>

        <div className="space-y-2">
          {ladderRows.map((row) => {
            const diffPct =
              coin.priceUsd > 0
                ? ((row.usd - coin.priceUsd) / coin.priceUsd) * 100
                : 0;
            return (
              <div
                key={row.tag}
                className={`flex items-center justify-between px-3 py-2 rounded-sm text-xs ${row.tone}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono font-bold px-1.5 py-0.5 rounded-sm bg-white/80 dark:bg-[#111111] text-[10px] shrink-0">
                    {row.tag}
                  </span>
                  <span className="truncate">{row.label}</span>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0 ml-2">
                  <div className="font-bold">
                    {formatCurrency(row.usd, currency, usdToMyr)}
                  </div>
                  {!row.isCurrent && (
                    <div className="text-[10px] opacity-80">
                      {formatSignedPct(diffPct, 1)} vs spot
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Scarcity, Supply, Volatility & ATH Drawdown */}
      <div className="nv-panel p-5 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-[#F2F2F2]">
              Scarcity, Liquidity & Risk
            </h3>
            <ExplainTooltip termKey="supplyScarcity" />
          </div>

          {/* Circulating vs Max Supply Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-500 dark:text-[#9A9A9A]">
                Circulating / Max Supply
              </span>
              <span className="font-mono font-semibold text-slate-800 dark:text-[#F2F2F2] tabular-nums">
                {formatNumberCompact(coin.circulatingSupply)} /{' '}
                {coin.maxSupply ? formatNumberCompact(coin.maxSupply) : 'Uncapped'}
              </span>
            </div>
            {supplyPct !== null ? (
              <>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-[#181818] overflow-hidden">
                  <div
                    className="h-full bg-[#76B900]"
                    style={{ width: `${supplyPct}%` }}
                  />
                </div>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E8E] mt-1 tabular-nums">
                  {supplyPct.toFixed(1)}% of hard-capped supply issued
                </p>
              </>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-[#8E8E8E]">
                Protocol-governed issuance (no fixed hard cap; monitor net staking/fee burn).
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-[#303030] text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-[#9A9A9A] inline-flex items-center">
              Market Cap <ExplainTooltip termKey="marketCap" />
            </span>
            <span className="font-mono font-semibold text-slate-800 dark:text-[#F2F2F2] tabular-nums">
              {formatCurrency(coin.marketCapUsd, currency, usdToMyr, { compact: true })}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-[#9A9A9A]">
              24h Liquidity (Vol / MCap)
            </span>
            <span className="font-mono font-semibold text-slate-800 dark:text-[#F2F2F2] tabular-nums">
              {formatCurrency(coin.volume24hUsd, currency, usdToMyr, { compact: true })} (
              {liquidityRatio.toFixed(2)}%)
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-[#9A9A9A] inline-flex items-center">
              30d Volatility <ExplainTooltip termKey="volatility30d" />
            </span>
            <span className="font-mono font-semibold text-slate-800 dark:text-[#F2F2F2] tabular-nums">
              {coin.indicators.volatility30dPct.toFixed(1)}% •{' '}
              {coin.indicators.volatilityCategory.split(' ')[0]}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-[#9A9A9A] inline-flex items-center">
              ATH Drawdown <ExplainTooltip termKey="athDrawdown" />
            </span>
            <span className="font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
              {formatSignedPct(coin.athDrawdownPct, 1)} (Peak{' '}
              {formatCurrency(coin.athUsd, currency, usdToMyr)})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

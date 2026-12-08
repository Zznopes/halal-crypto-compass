import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { CoinSelector } from './CoinSelector';
import { PriceChart } from './PriceChart';
import { IndicatorPanel } from './IndicatorPanel';
import { DcaScoreCard } from './DcaScoreCard';
import { LimitEntryPlanner } from './LimitEntryPlanner';

export const DeepDiveTab: React.FC = () => {
  const { snapshot, selectedCoinId } = useAppContext();
  if (!snapshot || snapshot.coins.length === 0) return null;

  const coin =
    snapshot.coins.find((c) => c.id === selectedCoinId) || snapshot.coins[0];

  return (
    <div className="space-y-6">
      <CoinSelector coin={coin} />
      <PriceChart coin={coin} />
      <IndicatorPanel coin={coin} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DcaScoreCard coin={coin} />
        <LimitEntryPlanner coin={coin} />
      </div>
    </div>
  );
};

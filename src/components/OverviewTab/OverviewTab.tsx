import React from 'react';
import { DailyBriefCard } from './DailyBriefCard';
import { FearGreedGauge } from './FearGreedGauge';
import { WatchlistGrid } from './WatchlistGrid';

export const OverviewTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <DailyBriefCard />
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <FearGreedGauge />
      </div>
      <WatchlistGrid />
    </div>
  );
};

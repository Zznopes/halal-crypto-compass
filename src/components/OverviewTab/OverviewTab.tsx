import React from 'react';
import { DailyBriefCard } from './DailyBriefCard';
import { FearGreedGauge } from './FearGreedGauge';
import { WatchlistGrid } from './WatchlistGrid';

export const OverviewTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7">
          <DailyBriefCard />
        </div>
        <div className="xl:col-span-5">
          <FearGreedGauge />
        </div>
      </div>
      <WatchlistGrid />
    </div>
  );
};

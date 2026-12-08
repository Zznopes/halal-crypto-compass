import React from 'react';
import { SyncStatusCard } from './SyncStatusCard';
import { DailyLogHistory } from './DailyLogHistory';

export const AutomationTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <SyncStatusCard />
      <DailyLogHistory />
    </div>
  );
};

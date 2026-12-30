import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { Navbar } from './components/Layout/Navbar';
import { LivePriceTicker } from './components/Layout/LivePriceTicker';
import { Footer } from './components/Layout/Footer';
import { AboutModal } from './components/Layout/AboutModal';
import { PriceAlertsModal } from './components/Layout/PriceAlertsModal';
import { OverviewTab } from './components/OverviewTab/OverviewTab';
import { DeepDiveTab } from './components/DeepDiveTab/DeepDiveTab';
import { CoinGuideTab } from './components/CoinGuideTab/CoinGuideTab';
import { BuyCalculatorTab } from './components/BuyCalculatorTab/BuyCalculatorTab';
import { ShariahTab } from './components/ShariahTab/ShariahTab';
import { AcademyLayout } from './components/AcademyTab/AcademyLayout';
import { AutomationTab } from './components/AutomationTab/AutomationTab';

const MainShell: React.FC = () => {
  const { activeTab, isLoadingInitial } = useAppContext();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F4F6F9] dark:bg-[#0A1224] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        <LivePriceTicker />

        <main className="flex-1 max-w-[1400px] w-full mx-auto px-3.5 sm:px-6 py-5">
          {isLoadingInitial ? (
            <div className="luno-card p-12 text-center space-y-3">
              <div className="inline-block w-8 h-8 border-[3px] border-[#1D63DC] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Loading Shariah-verified market snapshot...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && <OverviewTab />}
              {activeTab === 'deep-dive' && <DeepDiveTab />}
              {activeTab === 'coin-guide' && <CoinGuideTab />}
              {activeTab === 'buy-calculator' && <BuyCalculatorTab />}
              {activeTab === 'shariah' && <ShariahTab />}
              {activeTab === 'academy' && <AcademyLayout />}
              {activeTab === 'automation' && <AutomationTab />}
            </>
          )}
        </main>

        <Footer />
      </div>

      <PriceAlertsModal />
      <AboutModal />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}

export default App;

import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { Navbar } from './components/Layout/Navbar';
import { LivePriceTicker } from './components/Layout/LivePriceTicker';
import { Footer } from './components/Layout/Footer';
import { AboutModal } from './components/Layout/AboutModal';
import { OverviewTab } from './components/OverviewTab/OverviewTab';
import { DeepDiveTab } from './components/DeepDiveTab/DeepDiveTab';
import { BuyCalculatorTab } from './components/BuyCalculatorTab/BuyCalculatorTab';
import { ShariahTab } from './components/ShariahTab/ShariahTab';
import { AcademyLayout } from './components/AcademyTab/AcademyLayout';
import { AutomationTab } from './components/AutomationTab/AutomationTab';

const MainShell: React.FC = () => {
  const { activeTab, isLoadingInitial } = useAppContext();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F3F4F6] dark:bg-[#1A1A1A] text-slate-900 dark:text-[#F2F2F2] transition-colors">
      <Navbar />

      <div className="flex-1 min-w-0 flex flex-col pb-16 lg:pb-0">
        <LivePriceTicker />

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-5">
          {isLoadingInitial ? (
            <div className="nv-panel p-12 text-center space-y-2.5">
              <div className="inline-block w-7 h-7 border-2 border-[#76B900] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium text-slate-600 dark:text-[#B5B5B5]">
                Loading Shariah-verified market snapshot...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && <OverviewTab />}
              {activeTab === 'deep-dive' && <DeepDiveTab />}
              {activeTab === 'buy-calculator' && <BuyCalculatorTab />}
              {activeTab === 'shariah' && <ShariahTab />}
              {activeTab === 'academy' && <AcademyLayout />}
              {activeTab === 'automation' && <AutomationTab />}
            </>
          )}
        </main>

        <Footer />
      </div>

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

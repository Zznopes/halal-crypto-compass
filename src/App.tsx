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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />
      <LivePriceTicker />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6">
        {isLoadingInitial ? (
          <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
            <div className="inline-block w-7 h-7 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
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

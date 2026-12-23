/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { SimulationForm } from './components/SimulationForm';
import { ResultsDashboard } from './components/ResultsDashboard';
import { VillageDatabase } from './components/VillageDatabase';
import { Methodology } from './components/Methodology';
import { Home } from './components/Home';
import { Contact } from './components/Contact';
import { simulateSROI, SimulationResult, Sector } from './utils/sroiEngine';
import { Village } from './data/villages';
import { SimulationHistory, HistoryItem } from './components/SimulationHistory';
import { GpdpReports } from './components/GpdpReports';
import { BundleAnalysis, BundleAnalysisState } from './components/BundleAnalysis';
import { CORE_FIVE_SECTORS } from './utils/doubleBenefitEngine';
import { BarChart3, LayoutDashboard, Database as DbIcon, FileText } from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

const HISTORY_STORAGE_KEY = 'ms-dsp-simulation-history';

function loadInitialHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function MainApp() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('Home');

  // Lifted Simulation Form state so switching tabs never resets user input
  const [formVillageId, setFormVillageId] = useState<string>('');
  const [formSector, setFormSector] = useState<Sector>('');
  const [formBudget, setFormBudget] = useState<number>(50);
  const [formFinancialYear, setFormFinancialYear] = useState<string>('2026-2027');

  // Active simulation result & selected village
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Lifted Simulation History & comparison selections shared with GPDP Reports
  const [historyList, setHistoryList] = useState<HistoryItem[]>(loadInitialHistory);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  // Lifted Bundle SROI / Cross-Sector Double-Benefit Detection state
  const [bundleState, setBundleState] = useState<BundleAnalysisState>({
    villageId: 'V001',
    enabledSectors: Object.fromEntries(
      CORE_FIVE_SECTORS.map((s) => [s, s === 'Rural Roads' || s === 'Micro-Irrigation' || s === 'Cold Storage'])
    ),
    budgets: {
      'Rural Roads': 40,
      'Drinking Water': 35,
      'Micro-Irrigation': 45,
      'Solar Microgrids': 30,
      'Cold Storage': 40,
    },
    horizon: 5,
    discountRatePct: 3.5,
    mode: 'cap_and_prorate',
    result: null,
  });

  const recordSimulationRun = useCallback((village: Village, result: SimulationResult) => {
    setHistoryList((prev) => {
      const latest = prev[0];
      if (
        latest &&
        latest.villageId === village.id &&
        latest.sector === result.sector &&
        latest.budget === result.investment
      ) {
        return prev;
      }

      const newItem: HistoryItem = {
        id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        villageId: village.id,
        villageName: village.name,
        district: village.district,
        panchayat: village.panchayat,
        sector: result.sector,
        budget: result.investment,
        sroiRatio: result.sroiRatio,
        pvBenefits: result.pvBenefits,
        requiredBudget: result.requiredBudget,
        minimumViableBudget: result.minimumViableBudget,
        coveragePercent: result.coveragePercent,
        shortfallLakhs: result.shortfallLakhs,
        surplusLakhs: result.surplusLakhs,
        isBudgetSufficient: result.isBudgetSufficient,
        sufficiencyStatus: result.sufficiencyStatus,
        metrics: result.metrics,
      };

      const updated = [newItem, ...prev].slice(0, 50);
      saveHistory(updated);
      return updated;
    });
  }, []);

  // Sync tab with simulation view logic for backward compatibility
  const activeView = activeTab.toLowerCase();

  const handleSimulate = (village: Village, sector: Sector, budget: number) => {
    setIsSimulating(true);
    setFormVillageId(village.id);
    setFormSector(sector);
    setFormBudget(budget);

    // Artificial delay to simulate processing
    setTimeout(() => {
      const result = simulateSROI(village, sector, budget);
      setSimulationResult(result);
      setSelectedVillage(village);
      recordSimulationRun(village, result);
      setIsSimulating(false);

      // Scroll to results
      setTimeout(() => {
        document.getElementById('sim-results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, 800);
  };

  const handleReset = () => {
    setFormVillageId('');
    setFormSector('');
    setFormBudget(50);
    setFormFinancialYear('2026-2027');
    setSimulationResult(null);
    setSelectedVillage(null);
  };

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistoryList((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveHistory(updated);
      return updated;
    });
    setSelectedForCompare((prev) => prev.filter((itemId) => itemId !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistoryList([]);
    setSelectedForCompare([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const currentFormParameters = formVillageId && formSector
    ? { villageId: formVillageId, sector: formSector, budget: formBudget }
    : null;

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans selection:bg-blue-100 selection:text-blue-900">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 py-8 md:px-8 space-y-8">
        
        {activeView === 'home' && <Home onStartSimulation={() => setActiveTab('Simulation')} />}

        {activeView === 'simulation' && (
          <div className="space-y-8">
            <div className="bg-white border rounded p-6 shadow-sm flex items-start gap-6">
              <div className="bg-blue-100 p-3 rounded-full hidden md:block">
                <BarChart3 className="w-8 h-8 text-[#1a3a5a]" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-[#1a3a5a]">{t.decisionSupportBannerTitle}</h2>
                <p className="text-sm text-gray-600 leading-relaxed max-w-3xl">
                  {t.decisionSupportBannerDesc}
                </p>
              </div>
            </div>
            
            <SimulationForm
              selectedVillageId={formVillageId}
              sector={formSector}
              budget={formBudget}
              financialYear={formFinancialYear}
              onVillageChange={setFormVillageId}
              onSectorChange={setFormSector}
              onBudgetChange={setFormBudget}
              onFinancialYearChange={setFormFinancialYear}
              onSimulate={handleSimulate}
              onReset={handleReset}
            />
            
            {isSimulating && (
              <div className="flex flex-col items-center justify-center p-20 space-y-4 bg-white border rounded shadow-sm">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-800 rounded-full animate-spin"></div>
                <div className="text-center">
                  <p className="text-[#1a3a5a] font-bold animate-pulse">{t.simulatingMsg}</p>
                  <p className="text-xs text-gray-500 mt-1 italic">{t.simulatingSubtitle}</p>
                </div>
              </div>
            )}

            {simulationResult && selectedVillage && !isSimulating && (
              <ResultsDashboard 
                result={simulationResult} 
                village={selectedVillage} 
              />
            )}

            {/* Simulation History & Analytical Multi-Policy Workbench */}
            <SimulationHistory
              historyList={historyList}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              onClearHistory={handleClearHistory}
              selectedForCompare={selectedForCompare}
              onSelectedForCompareChange={setSelectedForCompare}
              activeResult={simulationResult}
              activeVillage={selectedVillage}
              currentFormParameters={currentFormParameters}
              onRestoreSimulation={(village, result) => {
                setFormVillageId(village.id);
                setFormSector(result.sector);
                setFormBudget(result.investment);
                setSelectedVillage(village);
                setSimulationResult(result);
              }}
            />
          </div>
        )}

        {activeTab === 'Bundle SROI' && (
          <BundleAnalysis state={bundleState} onChangeState={setBundleState} />
        )}

        {activeView === 'village database' && <VillageDatabase />}
        
        {activeView === 'methodology' && <Methodology />}

        {activeView === 'about ms-dsp' && (
          <div className="bg-white border shadow-sm p-8 space-y-6 text-gray-800">
            <h2 className="text-2xl font-bold text-[#1a3a5a]">{t.aboutTitle}</h2>
            <div className="prose max-w-none text-sm text-gray-600 space-y-4">
              <p>
                {t.aboutDesc}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                <div className="p-4 border rounded bg-gray-50">
                  <h4 className="font-bold text-[#800000] mb-2 flex items-center gap-2"><LayoutDashboard className="w-4 h-4" /> {t.predictivePlanningTitle}</h4>
                  <p className="text-xs">{t.predictivePlanningDesc}</p>
                </div>
                <div className="p-4 border rounded bg-gray-50">
                  <h4 className="font-bold text-[#800000] mb-2 flex items-center gap-2"><DbIcon className="w-4 h-4" /> {t.dataIntegrationTitle}</h4>
                  <p className="text-xs">{t.dataIntegrationDesc}</p>
                </div>
                <div className="p-4 border rounded bg-gray-50">
                  <h4 className="font-bold text-[#800000] mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> {t.evidencePolicyTitle}</h4>
                  <p className="text-xs">{t.evidencePolicyDesc}</p>
                </div>
              </div>
              <p className="pt-4 border-t italic">
                {t.academicNote}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'GPDP Reports' && (
          <GpdpReports
            activeVillage={selectedVillage}
            activeResult={simulationResult}
            historyList={historyList}
            onSimulateSector={(village, sector, budget) => {
              const result = simulateSROI(village, sector, budget);
              setFormVillageId(village.id);
              setFormSector(sector);
              setFormBudget(budget);
              setSelectedVillage(village);
              setSimulationResult(result);
              recordSimulationRun(village, result);
              setActiveTab('Simulation');
            }}
            onGoToSimulation={() => setActiveTab('Simulation')}
          />
        )}

        {activeTab === 'Contact' && (
          <Contact />
        )}

      </main>

      {/* Persistent Footer */}
      <footer className="bg-[#1a3a5a] text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="max-w-md">
            <h4 className="font-bold text-lg mb-4">{t.footerGovTitle}</h4>
            <p className="text-gray-300 text-sm leading-relaxed">
              {t.footerGovDesc}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-4 text-sm text-gray-300">
            <a href="#" className="hover:text-white transition-colors">{t.privacyPolicy}</a>
            <a href="#" className="hover:text-white transition-colors">{t.usageStats}</a>
            <a href="#" className="hover:text-white transition-colors">{t.termsOfService}</a>
            <a href="#" className="hover:text-white transition-colors">{t.msDspTitle}</a>
          </div>
          <div className="text-right">
            <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm border border-white/5">
              <p className="text-[10px] uppercase font-bold text-blue-300 mb-1">{t.authenticatedVia}</p>
              <p className="text-xs font-bold">{t.kswanNetwork}</p>
            </div>
            <p className="text-[10px] text-gray-400 mt-4 italic">
              Designed & Developed for academic research | Best viewed in Chrome / Firefox at 1280x800
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-8 border-t border-white/5 text-center text-xs text-gray-400">
          {t.footerNote}
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}

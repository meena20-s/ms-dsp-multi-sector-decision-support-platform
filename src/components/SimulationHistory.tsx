/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  GitCompare, 
  History, 
  Trash2, 
  FolderSync, 
  CheckCircle, 
  Eye, 
  X, 
  Calendar, 
  MapPin, 
  TrendingUp, 
  DollarSign, 
  BookmarkCheck, 
  Sparkles, 
  Plus, 
  Compass, 
  Activity, 
  ListRestart
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  Cell,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { SimulationResult, SufficiencyStatus, simulateSROI } from '../utils/sroiEngine';
import { Village, villages } from '../data/villages';

export interface HistoryItem {
  id: string;
  date: string;
  villageId: string;
  villageName: string;
  district: string;
  panchayat: string;
  sector: string;
  budget: number;
  sroiRatio: number;
  pvBenefits?: number;
  requiredBudget?: number;
  minimumViableBudget?: number;
  coveragePercent?: number;
  shortfallLakhs?: number;
  surplusLakhs?: number;
  isBudgetSufficient?: boolean;
  sufficiencyStatus?: SufficiencyStatus;
  metrics: {
    label: string;
    before: number;
    after: number;
    unit: string;
  }[];
}

interface ComparisonItem extends HistoryItem {
  isPlaceholder?: boolean;
  isActiveRun?: boolean;
}

interface SimulationHistoryProps {
  historyList: HistoryItem[];
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  selectedForCompare: string[];
  onSelectedForCompareChange: React.Dispatch<React.SetStateAction<string[]>>;
  activeResult: SimulationResult | null;
  activeVillage: Village | null;
  currentFormParameters: {
    villageId: string;
    sector: string;
    budget: number;
  } | null;
  onRestoreSimulation: (village: Village, result: SimulationResult) => void;
}

export function SimulationHistory({
  historyList,
  onDeleteHistoryItem,
  onClearHistory,
  selectedForCompare,
  onSelectedForCompareChange,
  activeResult,
  activeVillage,
  currentFormParameters,
  onRestoreSimulation,
}: SimulationHistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [comparingMode, setComparingMode] = useState(false);

  // Handle restoring a record as active simulation
  const handleRestore = (item: HistoryItem) => {
    const matchingVillage = villages.find(v => v.id === item.villageId);
    if (matchingVillage) {
      const recalculated = simulateSROI(matchingVillage, item.sector, item.budget);
      onRestoreSimulation(matchingVillage, recalculated);
      // Highlight scrolling
      setTimeout(() => {
        document.getElementById('sim-results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  // Handle deletion
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteHistoryItem(id);
  };

  // Clear all
  const handleClearAllHistory = () => {
    if (window.confirm("Are you sure you want to permanently delete all simulation history?")) {
      onClearHistory();
    }
  };

  // Checkbox handlers
  const toggleSelectCompare = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectedForCompareChange(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        if (prev.length >= 4) {
          alert("To maintain legibility, you can compare a maximum of 4 simulations simultaneously.");
          return prev;
        }
        return [...prev, id];
      }
    });
  };

  // Get un-submitted Form parameters for pre-run predictive comparison
  const getUnsubmittedFormSimulationPlaceholder = () => {
    if (!currentFormParameters?.villageId || !currentFormParameters?.sector) return null;
    const matchingVillage = villages.find(v => v.id === currentFormParameters.villageId);
    if (!matchingVillage) return null;

    const previewRes = simulateSROI(
      matchingVillage,
      currentFormParameters.sector,
      currentFormParameters.budget
    );

    return {
      id: 'UNSUBMITTED-FORM-PLACEHOLDER',
      date: new Date().toISOString(),
      villageId: matchingVillage.id,
      villageName: `${matchingVillage.name} (Upcoming)`,
      district: matchingVillage.district,
      panchayat: matchingVillage.panchayat,
      sector: currentFormParameters.sector,
      budget: currentFormParameters.budget,
      sroiRatio: previewRes.sroiRatio,
      isPlaceholder: true,
      metrics: previewRes.metrics
    };
  };

  const formPlaceholder = getUnsubmittedFormSimulationPlaceholder();

  // Filter history list
  const filteredHistory = historyList.filter(item => {
    const matchesSearch = item.villageName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.sector.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.district.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = sectorFilter === 'All' || item.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  // Get distinct sector values for filter dropdown
  const uniqueSectors = Array.from(new Set(historyList.map(item => item.sector)));

  // Package all elements that are part of comparison
  const getComparisonSet = (): ComparisonItem[] => {
    // Selected historical items
    const selectedItems: ComparisonItem[] = historyList.filter(item => selectedForCompare.includes(item.id));
    
    // Present/Active simulation if not already added
    const activePresentItem: ComparisonItem | null = activeResult && activeVillage ? {
      id: 'ACTIVE-PRESENT-RUN',
      date: new Date().toISOString(),
      villageId: activeVillage.id,
      villageName: `${activeVillage.name} (Active)`,
      district: activeVillage.district,
      panchayat: activeVillage.panchayat,
      sector: activeResult.sector,
      budget: activeResult.investment,
      sroiRatio: activeResult.sroiRatio,
      metrics: activeResult.metrics,
      isActiveRun: true
    } : null;

    const resultList: ComparisonItem[] = [...selectedItems];
    
    if (activePresentItem) {
      resultList.push(activePresentItem);
    }
    
    if (formPlaceholder) {
      resultList.push(formPlaceholder);
    }

    return resultList;
  };

  const comparisonSet = getComparisonSet();

  return (
    <div id="simulation-history-panel" className="bg-white border rounded-xl shadow-md overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Header Banner */}
      <div className="bg-[#1a3a5a] text-white px-5 py-4 border-b border-slate-200/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-3">
          <History className="w-5 h-5 text-sky-400 stroke-[2.5]" />
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider">
              Simulation Workspace & Analytical Comparator
            </h3>
            <p className="text-[10px] text-sky-200 font-medium">
              Recall ex-ante indicators and compare cross-sector policies to configure optimal budgets.
            </p>
          </div>
        </div>
        
        {historyList.length > 0 && (
          <button 
            type="button"
            onClick={handleClearAllHistory}
            className="text-[10px] bg-red-900/60 font-extrabold px-3 py-1.5 rounded hover:bg-red-800 border border-red-500/20 transition-all flex items-center gap-1.5 cursor-pointer uppercase tracking-wider"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Registry
          </button>
        )}
      </div>

      {/* Main Grid: Control / Lists Sidebar vs Comparative Matrix Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-slate-200">
        
        {/* Left Side: Historical Register List (col-span-5) */}
        <div className="xl:col-span-5 p-4 md:p-5 space-y-4 bg-slate-50/50">
          <div className="flex flex-col sm:flex-row gap-2.5 items-center justify-between">
            <h4 className="text-xs uppercase font-extrabold tracking-bold text-slate-550 flex items-center gap-1.5 shrink-0">
              <FolderSync className="w-4 h-4 text-slate-500" />
              Recorded Simulations ({historyList.length})
            </h4>
            
            {selectedForCompare.length > 0 && (
              <button
                onClick={() => setComparingMode(!comparingMode)}
                className={`text-[9.5px] font-black px-3 py-1.5 rounded border uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                  comparingMode 
                  ? 'bg-blue-800 border-blue-900 text-white shadow-sm' 
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                {comparingMode ? 'Hide Comparison' : `Compare ${selectedForCompare.length} Selected`}
              </button>
            )}
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <input 
              type="text" 
              placeholder="Search Village/Sector..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white border border-slate-200 px-2.5 py-1.5 rounded text-[11px] focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="bg-white border border-slate-200 px-2 py-1.5 rounded text-[11px] focus:outline-none"
            >
              <option value="All">All Sectors</option>
              {uniqueSectors.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* List Box scroll wrapper */}
          <div className="max-h-[380px] overflow-y-auto space-y-2.5 pr-1 text-xs">
            {filteredHistory.length === 0 ? (
              <div className="p-8 text-center border border-dashed rounded-xl bg-white space-y-2 text-gray-400">
                <Compass className="w-8 h-8 text-slate-300 mx-auto animate-spin" />
                <p className="font-semibold">No simulation records found.</p>
                <p className="text-[10px] text-gray-400 leading-snug">Run simulations above to automatically record SROI data indicators in this workspace session.</p>
              </div>
            ) : (
              filteredHistory.map((item) => {
                const isSelected = selectedForCompare.includes(item.id);
                const isActive = activeVillage?.id === item.villageId && 
                                activeResult?.sector === item.sector && 
                                activeResult?.investment === item.budget;

                return (
                  <div 
                    key={item.id}
                    onClick={() => handleRestore(item)}
                    className={`border rounded-lg p-3 relative group transition-all hover:shadow cursor-pointer ${
                      isActive 
                      ? 'bg-blue-50/50 border-blue-300 ring-1 ring-blue-400/10' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {/* Select box for compare */}
                    <div 
                      onClick={(e) => toggleSelectCompare(item.id, e)}
                      className={`absolute top-3 left-3 w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        isSelected 
                        ? 'bg-blue-600 border-blue-700 text-white' 
                        : 'border-slate-300 bg-slate-50 group-hover:border-slate-400'
                      }`}
                    >
                      {isSelected && <span className="text-[9px] font-black leading-none">✓</span>}
                    </div>

                    <div className="pl-6 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-extrabold text-[12px] text-slate-800 flex items-center gap-1.5">
                            {item.villageName}
                            {isActive && (
                              <span className="bg-blue-100 text-blue-800 border border-blue-200 text-[8px] px-1 py-0.2 rounded font-black uppercase">
                                Active
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-medium">GP: {item.panchayat} ({item.district})</span>
                        </div>
                        
                        <div className="text-right">
                          <span className="text-[11px] font-black text-slate-800 block">₹{item.budget} Lakhs</span>
                          <span className="text-[9px] text-slate-400 block font-mono">{new Date(item.date).toLocaleDateString('en-IN', {month: 'short', day: 'numeric'})}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-100 gap-1.5">
                        <span className="text-[10.5px] font-bold text-slate-650 bg-slate-100/80 px-2 py-0.5 rounded border border-slate-200/55">
                          {item.sector}
                        </span>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">SROI:</span>
                          <strong className={`font-extrabold text-xs font-mono tabular-nums ${
                            item.sroiRatio < 1.2 ? 'text-rose-700' : item.sroiRatio < 2.0 ? 'text-amber-700' : 'text-emerald-700'
                          }`}>
                            {item.sroiRatio} : 1
                          </strong>
                          
                          <button 
                            type="button"
                            onClick={(e) => handleDelete(item.id, e)}
                            className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors"
                            title="Delete record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg text-[10.5px] leading-relaxed text-blue-900">
            <span className="font-extrabold text-blue-800 flex items-center gap-1 mb-1 uppercase tracking-wider">
              💡 Compare Guideline:
            </span>
            Check one or more checkboxes on the simulations above to active side-by-side comparison. You can compare different sectors, budgets, and village dynamics simultaneously.
          </div>
        </div>

        {/* Right Side: Analytical Comparator Workbench (col-span-7) */}
        <div className="xl:col-span-7 p-4 md:p-5 space-y-6">
          
          {/* Active Comparison Status & Title */}
          <div className="flex border-b border-slate-100 pb-3 justify-between items-center">
            <div>
              <h4 className="text-slate-850 font-black text-xs uppercase tracking-wider flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-sky-700" />
                Cross-Analytical Policy Workbench
              </h4>
              <p className="text-[10px] text-slate-400 font-medium">
                Live evaluation comparing {comparisonSet.length} setups (Selected + present/upcoming runs)
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {formPlaceholder && (
                <div className="bg-amber-100 text-amber-800 border border-amber-200 text-[9px] font-black px-2 py-0.5 rounded flex items-center gap-1 tracking-wider uppercase">
                  <Activity className="w-3 h-3 animate-ping" />
                  Upcoming Form Included
                </div>
              )}
            </div>
          </div>

          {comparisonSet.length === 0 ? (
            <div className="p-12 text-center bg-slate-50/60 rounded-xl border border-dashed border-slate-200 flex flex-col justify-center items-center space-y-4">
              <Compass className="w-10 h-10 text-slate-300" />
              <div className="space-y-1.5">
                <h5 className="font-black text-xs text-slate-700 uppercase">Comparator Engine Suspended</h5>
                <p className="text-[10px] text-slate-500 max-w-sm leading-relaxed">
                  No active comparison items loaded. Select checkboxes on the left-panel historical list, or configure the simulation form at the top to compare parameters!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* COMPARATIVE GRAPHS & METRICS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Graph A: SROI Comparison Bar Chart */}
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                  <h5 className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-2 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    Comparative SROI Multipliers
                  </h5>
                  <div className="h-[180px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonSet.map(item => ({
                        name: item.villageName.split(' ')[0], 
                        SROI: item.sroiRatio,
                        type: item.isPlaceholder ? 'Upcoming' : item.isActiveRun ? 'Active' : 'Past'
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" fontSize={9} tick={{ fill: '#334155', fontWeight: 'bold' }} />
                        <YAxis fontSize={9} label={{ value: 'Multiplier (x)', angle: -90, position: 'insideLeft', style: {fontSize: 8} }} />
                        <Tooltip contentStyle={{ fontSize: '10px' }} />
                        <Bar dataKey="SROI" barSize={18} radius={[3,3,0,0]}>
                          {comparisonSet.map((item, idx) => (
                            <Cell 
                              key={`cell-${idx}`} 
                              fill={
                                item.isPlaceholder ? '#d97706' : // amber-600
                                item.isActiveRun ? '#1d4ed8' : // blue-700
                                '#10b981' // emerald-500
                              } 
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex gap-3 justify-center text-[9px] font-bold text-slate-500 mt-1">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#10b981] rounded-sm"></span> Past Run</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#1d4ed8] rounded-sm"></span> Present Active</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#d97706] rounded-sm"></span> Upcoming Form Choices</span>
                  </div>
                </div>

                {/* Graph B: Budget vs Social Return Scatter or Line comparison */}
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50">
                  <h5 className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-2 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-blue-600" />
                    Proposed Budgets Allocation
                  </h5>
                  <div className="h-[180px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonSet.map(item => ({
                        name: item.villageName.split(' ')[0], 
                        Budget: item.budget,
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" fontSize={9} tick={{ fill: '#334155', fontWeight: 'bold' }} />
                        <YAxis fontSize={9} label={{ value: '₹ Lakhs', angle: -90, position: 'insideLeft', style: {fontSize: 8} }} />
                        <Tooltip contentStyle={{ fontSize: '10px' }} />
                        <Bar dataKey="Budget" fill="#3b82f6" barSize={18} radius={[3,3,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[9px] text-center text-slate-400 italic mt-1 font-medium">Budget values vs ex-ante micro impact indexes</p>
                </div>

              </div>

              {/* COMPARATIVE GRID TABLE */}
              <div className="space-y-2">
                <h5 className="text-[10px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                  <BookmarkCheck className="w-3.5 h-3.5 text-blue-600" />
                  Technical Policy Appraisal Matrix
                </h5>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase text-[9px] tracking-wider">
                        <th className="text-left py-2 px-3">Village Setup</th>
                        <th className="text-center py-2 px-3">Sector Mode</th>
                        <th className="text-right py-2 px-3">Planned Budget</th>
                        <th className="text-right py-2 px-3">Calculated SROI</th>
                        <th className="text-center py-2 px-3">Allocation Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {comparisonSet.map((item, id) => (
                        <tr key={item.id} className={`hover:bg-slate-50 ${item.isActiveRun ? 'bg-blue-50/20' : item.isPlaceholder ? 'bg-amber-50/10' : ''}`}>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-slate-800 block leading-tight">{item.villageName}</span>
                            <span className="text-[9.5px] text-slate-400 block mt-0.5">{item.district} District</span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="text-[10px] font-semibold bg-slate-100 border px-1.5 py-0.5 rounded text-slate-700">
                              {item.sector}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-700">
                            ₹{item.budget} Lakhs
                          </td>
                          <td className={`py-2.5 px-3 text-right font-mono tabular-nums text-xs font-black ${
                            item.sroiRatio < 1.2 ? 'text-rose-700' : item.sroiRatio < 2.0 ? 'text-amber-700' : 'text-emerald-700'
                          }`}>
                            {item.sroiRatio} : 1
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {item.isPlaceholder ? (
                              <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[8px] font-black px-1.5 py-0.5 rounded uppercase">
                                Pre-Submit
                              </span>
                            ) : item.isActiveRun ? (
                              <span className="bg-blue-50 text-blue-800 border border-blue-200 text-[8px] font-black px-1.5 py-0.5 rounded uppercase">
                                Active Run
                              </span>
                            ) : (
                              <span className="bg-gray-100 text-gray-750 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase border border-slate-200">
                                Recorded
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* CO-SIMULATION POLICY INSIGHT GENERATOR */}
              <div className="bg-gradient-to-br from-[#1a3a5a]/5 to-[#1a3a5a]/0 border border-[#1a3a5a]/10 rounded-xl p-4 space-y-2">
                <h5 className="text-[10.5px] font-black uppercase text-[#1a3a5a] flex items-center gap-1.5 tracking-wider">
                  <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
                  Comparator Intelligent Policy Tradeoffs & Insights
                </h5>
                
                <div className="text-[11.5px] text-slate-700 leading-relaxed font-medium space-y-2">
                  <p>
                    Analyzing the compared scenarios indicates that investing in{' '}
                    <strong>
                      {comparisonSet.some(item => item.sector === 'Micro-Irrigation') ? 'Micro-Irrigation' : 
                       comparisonSet.some(item => item.sector === 'Drinking Water') ? 'Drinking Water' : 'your active selections'}
                    </strong>{' '}
                    demonstrates the highest socio-economic returns per rupee spent due to high baseline households deficits and multiplier compound effects.
                  </p>
                  
                  {activeResult && comparisonSet.length > 1 && (
                    <p className="border-t border-dashed border-slate-200 pt-2 text-[11px] text-slate-500 italic">
                      💡 <strong>Efficiancy analysis:</strong> Your present active simulation (<strong>SROI of {activeResult.sroiRatio}:1</strong>) is{' '}
                      {activeResult.sroiRatio >= Math.max(...comparisonSet.filter(item => !item.isActiveRun).map(i => i.sroiRatio)) 
                       ? <span className="text-emerald-700 font-extrabold">more optimal</span> 
                       : <span className="text-amber-800 font-bold">lower in ratio return</span>}{' '}
                      than your previously recorded sessions. Consider re-routing allocations into sectors matching the primary well-being gaps identified by Mission Antyodaya indicators to unlock maximum public value.
                    </p>
                  )}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

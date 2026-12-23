/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Printer,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Award,
  TrendingDown,
  RefreshCw,
  Building2,
  ArrowRight,
  MinusCircle,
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
} from 'recharts';
import jsPDF from 'jspdf';
import { villages, Village } from '../data/villages';
import { simulateSROI, SimulationResult, SufficiencyStatus } from '../utils/sroiEngine';
import { HistoryItem } from './SimulationHistory';
import { useLanguage } from '../context/LanguageContext';

const CORE_GPDP_SECTORS = [
  'Rural Roads',
  'Drinking Water',
  'Micro-Irrigation',
  'Solar Microgrids',
  'Cold Storage',
];

type AllocationSource = 'active' | 'saved' | 'optimal' | 'custom' | 'unsimulated';

interface AllocationEntry {
  budget: number;
  source: AllocationSource;
}

interface GpdpReportsProps {
  activeVillage: Village | null;
  activeResult: SimulationResult | null;
  historyList: HistoryItem[];
  onSimulateSector?: (village: Village, sector: string, budget: number) => void;
  onGoToSimulation?: () => void;
}

interface SectorPlanRow {
  sector: string;
  proposedBudget: number;
  source: AllocationSource;
  simulation: SimulationResult;
  isPrimaryGap: boolean;
}

export function GpdpReports({
  activeVillage,
  activeResult,
  historyList,
  onSimulateSector,
  onGoToSimulation,
}: GpdpReportsProps) {
  const { t, language } = useLanguage();
  const [viewMode, setViewMode] = useState<'single' | 'matrix'>('single');
  const [selectedVillageId, setSelectedVillageId] = useState<string>(
    activeVillage?.id || historyList[0]?.villageId || villages[0].id
  );
  const [financialYear, setFinancialYear] = useState<string>('2026-2027');
  const [allocationMap, setAllocationMap] = useState<Record<string, AllocationEntry>>({});
  const [exportMessage, setExportMessage] = useState<string>('');
  const [searchDistrict, setSearchDistrict] = useState<string>('All');
  const [onlySimulatedMatrix, setOnlySimulatedMatrix] = useState<boolean>(false);

  const selectedVillage = useMemo(
    () => villages.find((v) => v.id === selectedVillageId) || villages[0],
    [selectedVillageId]
  );

  // Build allocations strictly from activeResult + historyList (or optimal baseline on explicit request)
  const buildVillageAllocations = (
    village: Village,
    currentActiveResult: SimulationResult | null,
    currentActiveVillage: Village | null,
    history: HistoryItem[],
    fillOptimal: boolean
  ): Record<string, AllocationEntry> => {
    const nextMap: Record<string, AllocationEntry> = {};
    const villageRuns = history.filter((h) => h.villageId === village.id);

    const latestBySector = new Map<string, { budget: number; source: 'active' | 'saved' }>();

    // First populate from saved history (oldest->newest or first occurrence since list is newest-first)
    for (const item of villageRuns) {
      if (!latestBySector.has(item.sector)) {
        latestBySector.set(item.sector, { budget: item.budget, source: 'saved' });
      }
    }

    // Active simulation result takes precedence for this village
    if (currentActiveResult && currentActiveVillage?.id === village.id) {
      latestBySector.set(currentActiveResult.sector, {
        budget: currentActiveResult.investment,
        source: 'active',
      });
    }

    const allSectors = new Set<string>(CORE_GPDP_SECTORS);
    for (const sec of latestBySector.keys()) {
      allSectors.add(sec);
    }

    for (const sector of allSectors) {
      if (fillOptimal) {
        const baseline = simulateSROI(village, sector, 50);
        nextMap[sector] = { budget: baseline.requiredBudget, source: 'optimal' };
      } else {
        const simEntry = latestBySector.get(sector);
        if (simEntry) {
          nextMap[sector] = { budget: simEntry.budget, source: simEntry.source };
        } else {
          nextMap[sector] = { budget: 0, source: 'unsimulated' };
        }
      }
    }

    return nextMap;
  };

  // Keep selectedVillageId synced when user runs a new simulation in Simulation tab
  useEffect(() => {
    if (activeVillage?.id) {
      setSelectedVillageId(activeVillage.id);
    }
  }, [activeVillage?.id, activeResult]);

  // Rebuild allocationMap whenever village, activeResult, or historyList changes
  useEffect(() => {
    setAllocationMap(
      buildVillageAllocations(selectedVillage, activeResult, activeVillage, historyList, false)
    );
  }, [selectedVillage, activeResult, activeVillage, historyList]);

  const handleSyncSavedRuns = () => {
    setAllocationMap(
      buildVillageAllocations(selectedVillage, activeResult, activeVillage, historyList, false)
    );
    setExportMessage(
      language === 'kn'
        ? `${selectedVillage.name} ಗ್ರಾಮದ ಸಿಮ್ಯುಲೇಶನ್ ದತ್ತಾಂಶವನ್ನು ಸಿಂಕ್ ಮಾಡಲಾಗಿದೆ.`
        : `Synced GPDP plan strictly from simulation data for ${selectedVillage.name}.`
    );
  };

  const handleFillRecommended = () => {
    setAllocationMap(
      buildVillageAllocations(selectedVillage, activeResult, activeVillage, historyList, true)
    );
    setExportMessage(
      language === 'kn'
        ? `${selectedVillage.name} ಗ್ರಾಮಕ್ಕೆ ಶಿಫಾರಸು ಮಾಡಿದ ಪೂರ್ಣ-ಅಗತ್ಯ ಬಜೆಟ್‌ಗಳನ್ನು ತುಂಬಲಾಗಿದೆ.`
        : `Populated full-need recommended allocations for ${selectedVillage.name}.`
    );
  };

  const handleBudgetEdit = (sector: string, value: number) => {
    const clamped = Math.max(0, Math.min(500, Number.isFinite(value) ? value : 0));
    setAllocationMap((prev) => ({
      ...prev,
      [sector]: {
        budget: clamped,
        source: clamped === 0 ? 'unsimulated' : 'custom',
      },
    }));
  };

  const sectorRows: SectorPlanRow[] = useMemo(() => {
    return Object.keys(allocationMap).map((sector) => {
      const entry = allocationMap[sector];
      const budget = Math.max(0, entry.budget);
      const baseline = simulateSROI(selectedVillage, sector, 50);
      const sim: SimulationResult =
        budget === 0
          ? {
              ...baseline,
              investment: 0,
              sroiRatio: 0,
              pvBenefits: 0,
              coveragePercent: 0,
              shortfallLakhs: baseline.requiredBudget,
              surplusLakhs: 0,
              isBudgetSufficient: false,
              sufficiencyStatus: 'insufficient',
            }
          : simulateSROI(selectedVillage, sector, budget);

      return {
        sector,
        proposedBudget: budget,
        source: entry.source,
        simulation: sim,
        isPrimaryGap:
          sector.toLowerCase() === selectedVillage.primaryDeprivationSector.toLowerCase(),
      };
    });
  }, [allocationMap, selectedVillage]);

  const simulatedRowsCount = useMemo(
    () =>
      sectorRows.filter((r) => r.source === 'active' || r.source === 'saved').length,
    [sectorRows]
  );

  const allocatedRowsCount = useMemo(
    () => sectorRows.filter((r) => r.proposedBudget > 0).length,
    [sectorRows]
  );

  // Portfolio-level GPDP KPIs
  const portfolioSummary = useMemo(() => {
    const totalProposed = Number(
      sectorRows.reduce((acc, r) => acc + r.proposedBudget, 0).toFixed(1)
    );
    const totalRequired = Number(
      sectorRows.reduce((acc, r) => acc + r.simulation.requiredBudget, 0).toFixed(1)
    );
    const totalPv = Number(
      sectorRows.reduce((acc, r) => acc + r.simulation.pvBenefits, 0).toFixed(2)
    );
    const weightedSroi =
      totalProposed > 0 ? Number((totalPv / totalProposed).toFixed(2)) : 0;

    // Need-weighted coverage across all village sectors
    const weightedCoverage =
      totalRequired > 0
        ? Math.round(
            (sectorRows.reduce(
              (acc, r) => acc + (r.simulation.coveragePercent / 100) * r.simulation.requiredBudget,
              0
            ) /
              totalRequired) *
              100
          )
        : 0;

    const allocatedRows = sectorRows.filter((r) => r.proposedBudget > 0);
    const insufficientAllocated = allocatedRows.filter(
      (r) => r.simulation.sufficiencyStatus === 'insufficient'
    );
    const partialAllocated = allocatedRows.filter(
      (r) => r.simulation.sufficiencyStatus === 'partially_sufficient'
    );
    const overAllocatedSectors = allocatedRows.filter(
      (r) => r.simulation.sufficiencyStatus === 'over_allocated'
    );

    let overallStatus: SufficiencyStatus | 'not_simulated';
    if (totalProposed === 0) {
      overallStatus = 'not_simulated';
    } else if (insufficientAllocated.length > 0 && weightedCoverage < 40) {
      overallStatus = 'insufficient';
    } else if (
      insufficientAllocated.length > 0 ||
      partialAllocated.length > 0 ||
      weightedCoverage < 75
    ) {
      overallStatus = 'partially_sufficient';
    } else if (overAllocatedSectors.length >= 2 && weightedSroi < 1.8) {
      overallStatus = 'over_allocated';
    } else if (weightedSroi >= 4.0) {
      overallStatus = 'outstanding';
    } else if (weightedSroi >= 3.0) {
      overallStatus = 'highly_favorable';
    } else {
      overallStatus = 'sufficient';
    }

    const totalShortfall = Number(
      sectorRows.reduce((acc, r) => acc + r.simulation.shortfallLakhs, 0).toFixed(1)
    );

    return {
      totalProposed,
      totalRequired,
      totalPv,
      weightedSroi,
      weightedCoverage,
      totalShortfall,
      overallStatus,
      insufficientAllocated,
      partialAllocated,
      overAllocatedSectors,
    };
  }, [sectorRows]);

  const getStatusMeta = (status: SufficiencyStatus | 'not_simulated') => {
    switch (status) {
      case 'not_simulated':
        return {
          label: t.gpdpNotSimulated,
          badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
          textClass: 'text-slate-600',
          icon: <MinusCircle className="w-4 h-4 text-slate-500 shrink-0" />,
        };
      case 'outstanding':
        return {
          label: t.tierOutstanding,
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          textClass: 'text-emerald-800',
          icon: <Award className="w-4 h-4 text-emerald-700 shrink-0" />,
        };
      case 'highly_favorable':
        return {
          label: t.tierHighlyFavorable,
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          textClass: 'text-emerald-700',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
        };
      case 'sufficient':
        return {
          label: t.tierSufficient,
          badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
          textClass: 'text-sky-800',
          icon: <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />,
        };
      case 'partially_sufficient':
        return {
          label: t.tierPartiallySufficient,
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          textClass: 'text-amber-700',
          icon: <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />,
        };
      case 'over_allocated':
        return {
          label: t.tierOverAllocated,
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          textClass: 'text-amber-800',
          icon: <TrendingDown className="w-4 h-4 text-amber-700 shrink-0" />,
        };
      case 'insufficient':
      default:
        return {
          label: t.tierInsufficient,
          badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
          textClass: 'text-rose-700',
          icon: <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />,
        };
    }
  };

  const overallStatusMeta = getStatusMeta(portfolioSummary.overallStatus);

  // District Matrix data (All 20 Gram Panchayats driven strictly by simulation data)
  const uniqueDistricts = useMemo(
    () => ['All', ...Array.from(new Set(villages.map((v) => v.district)))],
    []
  );

  const matrixRows = useMemo(() => {
    const rows = villages
      .filter((v) => searchDistrict === 'All' || v.district === searchDistrict)
      .map((village) => {
        const villageMap = buildVillageAllocations(
          village,
          activeResult,
          activeVillage,
          historyList,
          false
        );
        const sectors = Object.keys(villageMap);
        let simulatedCount = 0;
        let totalNeed = 0;
        let totalPlanned = 0;
        let totalPv = 0;
        let coveredNeed = 0;
        let anyInsufficient = false;
        let anyPartial = false;

        for (const sec of sectors) {
          const entry = villageMap[sec];
          const baseline = simulateSROI(village, sec, 50);
          totalNeed += baseline.requiredBudget;
          if (entry.budget > 0) {
            simulatedCount += 1;
            const sim = simulateSROI(village, sec, entry.budget);
            totalPlanned += sim.investment;
            totalPv += sim.pvBenefits;
            coveredNeed += (sim.coveragePercent / 100) * sim.requiredBudget;
            if (sim.sufficiencyStatus === 'insufficient') anyInsufficient = true;
            if (sim.sufficiencyStatus === 'partially_sufficient') anyPartial = true;
          }
        }

        totalNeed = Number(totalNeed.toFixed(1));
        totalPlanned = Number(totalPlanned.toFixed(1));
        totalPv = Number(totalPv.toFixed(2));
        const portfolioSroi =
          totalPlanned > 0 ? Number((totalPv / totalPlanned).toFixed(2)) : 0;
        const avgCoverage =
          totalNeed > 0 ? Math.round((coveredNeed / totalNeed) * 100) : 0;

        let status: SufficiencyStatus | 'not_simulated';
        if (totalPlanned === 0) {
          status = 'not_simulated';
        } else if (anyInsufficient && avgCoverage < 40) {
          status = 'insufficient';
        } else if (anyInsufficient || anyPartial || avgCoverage < 75) {
          status = 'partially_sufficient';
        } else if (portfolioSroi >= 4.0) {
          status = 'outstanding';
        } else if (portfolioSroi >= 3.0) {
          status = 'highly_favorable';
        } else {
          status = 'sufficient';
        }

        return {
          village,
          simulatedCount,
          totalSectors: sectors.length,
          totalNeed,
          totalPlanned,
          totalPv,
          portfolioSroi,
          avgCoverage,
          status,
        };
      });

    const filtered = onlySimulatedMatrix ? rows.filter((r) => r.simulatedCount > 0) : rows;
    return [...filtered].sort((a, b) => b.simulatedCount - a.simulatedCount);
  }, [activeResult, activeVillage, historyList, searchDistrict, onlySimulatedMatrix]);

  // Download Consolidated GPDP PDF Dossier (Vector jsPDF)
  const handleDownloadGpdpPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const reportRef = `GPDP-${selectedVillage.id}-${financialYear}`;

    doc.setFillColor(26, 58, 90);
    doc.rect(10, 12, 190, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('MULTI-SECTOR DECISION SUPPORT PLATFORM (MS-DSP)', 15, 20);
    doc.setFontSize(16);
    doc.text('Gram Panchayat Development Plan (GPDP) Dossier', 15, 29);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(219, 234, 254);
    doc.text(
      `Financial Year: ${financialYear}  |  Ref: ${reportRef}  |  Simulated Sectors: ${simulatedRowsCount}`,
      15,
      37
    );

    // Village Profile Box
    doc.setFillColor(248, 250, 252);
    doc.rect(10, 50, 190, 28, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(10, 50, 190, 28, 'S');

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Gram Panchayat:', 15, 57);
    doc.text('Village / District:', 15, 64);
    doc.text('Population:', 15, 71);
    doc.text('Primary Deprivation:', 110, 57);
    doc.text('Total Proposed Budget:', 110, 64);
    doc.text('Portfolio SROI / Status:', 110, 71);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(selectedVillage.panchayat, 46, 57);
    doc.text(`${selectedVillage.name} (${selectedVillage.district})`, 46, 64);
    doc.text(selectedVillage.population.toLocaleString(), 46, 71);
    doc.text(selectedVillage.primaryDeprivationSector, 146, 57);
    doc.text(
      `INR ${portfolioSummary.totalProposed}L (Need: INR ${portfolioSummary.totalRequired}L)`,
      146,
      64
    );
    doc.text(
      portfolioSummary.totalProposed > 0
        ? `${portfolioSummary.weightedSroi}:1 (${overallStatusMeta.label})`
        : overallStatusMeta.label,
      146,
      71
    );

    // Executive Summary Row
    doc.setFillColor(241, 245, 249);
    doc.rect(10, 83, 190, 12, 'F');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text(`Weighted Deficit Coverage: ${portfolioSummary.weightedCoverage}%`, 15, 90);
    doc.text(`5-Yr Social Value (PV): INR ${portfolioSummary.totalPv}L`, 82, 90);
    doc.text(`Total Shortfall: INR ${portfolioSummary.totalShortfall}L`, 148, 90);

    // Table Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text('SECTOR-WISE CAPITAL ALLOCATION & SROI APPRAISAL', 14, 105);

    doc.setFillColor(30, 41, 59);
    doc.rect(10, 109, 190, 8, 'F');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text('Sector', 13, 114);
    doc.text('Est. Need', 72, 114);
    doc.text('Min Viable', 95, 114);
    doc.text('Proposed', 118, 114);
    doc.text('Cov %', 139, 114);
    doc.text('SROI', 155, 114);
    doc.text('Sufficiency', 173, 114);

    let y = 123;
    sectorRows.forEach((row) => {
      const rowStatus: SufficiencyStatus | 'not_simulated' =
        row.proposedBudget === 0 ? 'not_simulated' : row.simulation.sufficiencyStatus;
      const meta = getStatusMeta(rowStatus);

      doc.setFont('helvetica', row.isPrimaryGap ? 'bold' : 'normal');
      doc.setTextColor(30, 41, 59);
      doc.text(`${row.sector}${row.isPrimaryGap ? ' *' : ''}`, 13, y);
      doc.setFont('courier', 'normal');
      doc.text(`INR ${row.simulation.requiredBudget}L`, 72, y);
      doc.text(`INR ${row.simulation.minimumViableBudget}L`, 95, y);
      doc.setFont('courier', 'bold');
      doc.text(`INR ${row.proposedBudget}L`, 118, y);
      doc.text(`${row.simulation.coveragePercent}%`, 139, y);
      doc.text(row.proposedBudget > 0 ? `${row.simulation.sroiRatio}:1` : '--', 155, y);
      doc.setFont('helvetica', 'bold');
      doc.text(meta.label, 173, y);

      doc.setDrawColor(226, 232, 240);
      doc.line(10, y + 3, 200, y + 3);
      y += 9;
    });

    // Notes
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('* Indicates the village primary deprivation sector in Mission Antyodaya baseline.', 12, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(26, 58, 90);
    doc.text('CONSOLIDATED GPDP ADVISORY', 12, y + 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const advisory =
      portfolioSummary.totalProposed === 0
        ? `No simulated budget allocations recorded for ${selectedVillage.name} yet. Total estimated village need across core sectors is INR ${portfolioSummary.totalRequired}L.`
        : portfolioSummary.insufficientAllocated.length > 0
        ? `Insufficient allocation detected in ${portfolioSummary.insufficientAllocated
            .map((s) => `${s.sector} (needs INR ${s.simulation.shortfallLakhs}L more)`)
            .join(', ')}. Increase funding above minimum viable floors before GPDP approval.`
        : `Simulated sectors clear minimum viable thresholds (${portfolioSummary.weightedCoverage}% overall village coverage, ${portfolioSummary.weightedSroi}:1 portfolio SROI). Total remaining unallocated village gap: INR ${portfolioSummary.totalShortfall}L.`;
    const wrapped = doc.splitTextToSize(advisory, 184);
    doc.text(wrapped, 12, y + 22);

    try {
      doc.save(`GPDP_Dossier_${selectedVillage.name}_${financialYear}.pdf`);
    } catch {
      const blob = doc.output('blob');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GPDP_Dossier_${selectedVillage.name}_${financialYear}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => window.URL.revokeObjectURL(url), 100);
    }

    setExportMessage(
      language === 'kn'
        ? `${selectedVillage.name} GPDP PDF ವರದಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಲಾಗಿದೆ.`
        : `Downloaded GPDP Dossier PDF for ${selectedVillage.name} (${financialYear}).`
    );
  };

  // Export CSV
  const handleExportCsv = () => {
    const headers = [
      'Village ID',
      'Village',
      'Gram Panchayat',
      'District',
      'Financial Year',
      'Sector',
      'Data Source',
      'Primary Gap',
      'Estimated Need (Rs Lakhs)',
      'Min Viable (Rs Lakhs)',
      'Proposed Budget (Rs Lakhs)',
      'Coverage (%)',
      'SROI Ratio',
      '5-Yr PV (Rs Lakhs)',
      'Shortfall (Rs Lakhs)',
      'Sufficiency Status',
    ];
    const csvRows = sectorRows.map((row) => [
      selectedVillage.id,
      selectedVillage.name,
      selectedVillage.panchayat,
      selectedVillage.district,
      financialYear,
      row.sector,
      row.source,
      row.isPrimaryGap ? 'Yes' : 'No',
      row.simulation.requiredBudget,
      row.simulation.minimumViableBudget,
      row.proposedBudget,
      row.simulation.coveragePercent,
      row.proposedBudget > 0 ? row.simulation.sroiRatio : 0,
      row.simulation.pvBenefits,
      row.simulation.shortfallLakhs,
      row.proposedBudget === 0 ? 'not_simulated' : row.simulation.sufficiencyStatus,
    ]);

    const csvContent = [headers, ...csvRows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GPDP_Plan_${selectedVillage.name}_${financialYear}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => window.URL.revokeObjectURL(url), 100);

    setExportMessage(
      language === 'kn'
        ? `${selectedVillage.name} GPDP CSV ಡೇಟಾ ರಫ್ತು ಮಾಡಲಾಗಿದೆ.`
        : `Exported GPDP CSV plan for ${selectedVillage.name}.`
    );
  };

  const chartData = sectorRows.map((row) => ({
    sector: row.sector,
    EstNeed: row.simulation.requiredBudget,
    Proposed: row.proposedBudget,
    SocialValuePV: row.simulation.pvBenefits,
  }));

  return (
    <div id="gpdp-reports-module" className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-lg text-[#1a3a5a] shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-[#1a3a5a]">{t.gpdpTitle}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.gpdpSubtitle}</p>
            </div>
          </div>

          {/* Segmented View Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-center shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'single'
                  ? 'bg-[#1a3a5a] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.gpdpViewSingle}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'matrix'
                  ? 'bg-[#1a3a5a] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.gpdpViewAll}
            </button>
          </div>
        </div>

        {viewMode === 'single' ? (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 max-w-2xl">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.gpdpSelectVillage}
                </label>
                <select
                  value={selectedVillageId}
                  onChange={(e) => {
                    setSelectedVillageId(e.target.value);
                    setExportMessage('');
                  }}
                  className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#1a3a5a]"
                >
                  {villages.map((v) => {
                    const hasSim =
                      (activeVillage?.id === v.id && activeResult !== null) ||
                      historyList.some((h) => h.villageId === v.id);
                    return (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.panchayat} · {v.district}){hasSim ? ' ★' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.financialYearLabel}
                </label>
                <select
                  value={financialYear}
                  onChange={(e) => setFinancialYear(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#1a3a5a]"
                >
                  <option value="2025-2026">2025-2026</option>
                  <option value="2026-2027">2026-2027</option>
                  <option value="2027-2028">2027-2028</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSyncSavedRuns}
                className="px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.gpdpSyncSavedBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleFillRecommended}
                className="px-3 py-2 text-xs font-bold text-[#1a3a5a] bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
              >
                {t.gpdpLoadOptimalBtn}
              </button>
              <button
                type="button"
                onClick={handleDownloadGpdpPdf}
                className="px-3.5 py-2 text-xs font-bold text-white bg-[#1a3a5a] rounded hover:bg-[#0d2a4a] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{t.gpdpDownloadPdfBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>{t.gpdpExportCsvBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 border border-slate-300 rounded hover:bg-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{t.gpdpPrintBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-800">{t.gpdpAllVillagesTitle}</h3>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlySimulatedMatrix}
                  onChange={(e) => setOnlySimulatedMatrix(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>
                  {language === 'kn' ? 'ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿದ ಗ್ರಾಮಗಳು ಮಾತ್ರ' : 'Simulated GPs only'}
                </span>
              </label>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600">{t.resultsDistrict}:</label>
                <select
                  value={searchDistrict}
                  onChange={(e) => setSearchDistrict(e.target.value)}
                  className="bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                >
                  {uniqueDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d === 'All' ? (language === 'kn' ? 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು' : 'All Districts') : d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {exportMessage && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-semibold flex items-center justify-between">
            <span>{exportMessage}</span>
            <button
              type="button"
              onClick={() => setExportMessage('')}
              className="text-emerald-700 hover:text-emerald-950 font-bold text-xs px-2"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {viewMode === 'single' ? (
        <div id="gpdp-printable-dossier" className="space-y-6">
          {/* Empty Simulation Guidance Banner if no simulations exist for this GP */}
          {allocatedRowsCount === 0 && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{t.gpdpNoSimBanner}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onGoToSimulation && (
                  <button
                    type="button"
                    onClick={onGoToSimulation}
                    className="px-3 py-1.5 text-xs font-bold bg-[#1a3a5a] text-white rounded hover:bg-[#0d2a4a] transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.gpdpRunSimLink}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleFillRecommended}
                  className="px-3 py-1.5 text-xs font-bold bg-white text-amber-900 border border-amber-300 rounded hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {t.gpdpLoadOptimalBtn}
                </button>
              </div>
            </div>
          )}

          {/* Village Metadata Line & Portfolio KPIs */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm text-slate-900">{selectedVillage.name}</strong>
                <span aria-hidden="true">·</span>
                <span>{selectedVillage.panchayat}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedVillage.district}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {t.thPopulation}: {selectedVillage.population.toLocaleString()}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.resultsPrimaryGap}:{' '}
                  <strong className="text-slate-900">
                    {selectedVillage.primaryDeprivationSector}
                  </strong>
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                {simulatedRowsCount > 0
                  ? t.gpdpSavedSourceNote.replace('{count}', String(simulatedRowsCount))
                  : t.gpdpBaselineSourceNote}
              </div>
            </div>

            {/* 4 Portfolio KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 border border-slate-200 rounded-xl bg-white">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  {t.gpdpTotalProposed}
                </span>
                <div className="text-xl font-black font-mono tabular-nums text-slate-900 mt-1">
                  ₹{portfolioSummary.totalProposed} L
                </div>
                <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                  {t.gpdpTotalNeed}: ₹{portfolioSummary.totalRequired} L
                </div>
              </div>

              <div className="p-4 border border-slate-200 rounded-xl bg-white">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  {t.gpdpPortfolioSroi}
                </span>
                <div
                  className={`text-xl font-black font-mono tabular-nums mt-1 ${
                    portfolioSummary.totalProposed === 0
                      ? 'text-slate-500'
                      : portfolioSummary.weightedSroi >= 2.0
                      ? 'text-emerald-700'
                      : portfolioSummary.weightedSroi >= 1.2
                      ? 'text-amber-700'
                      : 'text-rose-700'
                  }`}
                >
                  {portfolioSummary.totalProposed > 0 ? `${portfolioSummary.weightedSroi} : 1` : '—'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{t.resultsSroiDesc}</div>
              </div>

              <div className="p-4 border border-slate-200 rounded-xl bg-white">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  {t.gpdpTotalPv}
                </span>
                <div className="text-xl font-black font-mono tabular-nums text-[#1a3a5a] mt-1">
                  ₹{portfolioSummary.totalPv} L
                </div>
                <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                  {t.resultsBudgetShortfall}: ₹{portfolioSummary.totalShortfall} L
                </div>
              </div>

              <div className="p-4 border border-slate-200 rounded-xl bg-white">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  {t.gpdpOverallSufficiency}
                </span>
                <div
                  className={`flex items-center gap-1.5 text-base font-black mt-1.5 ${overallStatusMeta.textClass}`}
                >
                  {overallStatusMeta.icon}
                  <span>{overallStatusMeta.label}</span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                  {portfolioSummary.weightedCoverage}% {t.resultsGapCoverage.toLowerCase()}
                </div>
              </div>
            </div>
          </div>

          {/* Sector Allocation Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                {t.gpdpSectorTableTitle}
              </h3>
              <span className="text-xs text-slate-500">
                {language === 'kn'
                  ? 'ಸಿಮ್ಯುಲೇಶನ್ ದತ್ತಾಂಶವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಲೋಡ್ ಮಾಡಲಾಗಿದೆ; ಅಗತ್ಯವಿದ್ದರೆ ಮೌಲ್ಯ ತಿದ್ದುಪಡಿ ಮಾಡಿ'
                  : 'Populated from simulation runs; edit proposed budgets (₹L) to model adjustments'}
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase text-[10px] tracking-wider">
                    <th className="text-left py-2.5 px-3">{t.gpdpThSector}</th>
                    <th className="text-right py-2.5 px-3">{t.gpdpThNeed}</th>
                    <th className="text-right py-2.5 px-3">{t.gpdpThMinViable}</th>
                    <th className="text-right py-2.5 px-3">{t.gpdpThProposed}</th>
                    <th className="text-right py-2.5 px-3">{t.gpdpThCoverage}</th>
                    <th className="text-right py-2.5 px-3">{t.gpdpThSroi}</th>
                    <th className="text-right py-2.5 px-3">{t.gpdpThPv}</th>
                    <th className="text-center py-2.5 px-3">{t.gpdpThStatus}</th>
                    {onSimulateSector && <th className="text-center py-2.5 px-3">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sectorRows.map((row) => {
                    const rowStatus: SufficiencyStatus | 'not_simulated' =
                      row.proposedBudget === 0
                        ? 'not_simulated'
                        : row.simulation.sufficiencyStatus;
                    const meta = getStatusMeta(rowStatus);
                    const sourceLabel =
                      row.source === 'active'
                        ? t.gpdpActiveRunTag
                        : row.source === 'saved'
                        ? t.gpdpSavedRunTag
                        : row.source === 'custom'
                        ? language === 'kn'
                          ? 'ಕಸ್ಟಮ್ ಸಂಪಾದನೆ'
                          : 'Custom edit'
                        : row.source === 'optimal'
                        ? language === 'kn'
                          ? 'ಶಿಫಾರಸು ಮಾಡಿದ ಅಂದಾಜು'
                          : 'Recommended baseline'
                        : t.gpdpNotSimulated;

                    return (
                      <tr key={row.sector} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-800">{row.sector}</div>
                          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                            {row.isPrimaryGap && (
                              <span className="text-amber-800 font-bold">
                                {t.gpdpPrimarySectorTag}
                              </span>
                            )}
                            {row.isPrimaryGap && <span aria-hidden="true">·</span>}
                            <span
                              className={
                                row.source === 'active' || row.source === 'saved'
                                  ? 'text-sky-700 font-semibold'
                                  : ''
                              }
                            >
                              {sourceLabel}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                          ₹{row.simulation.requiredBudget}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-500">
                          ₹{row.simulation.minimumViableBudget}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <input
                            type="number"
                            min={0}
                            max={500}
                            value={row.proposedBudget}
                            onChange={(e) => handleBudgetEdit(row.sector, Number(e.target.value))}
                            aria-label={`${row.sector} proposed budget in lakhs`}
                            className="w-20 text-right bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono tabular-nums font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#1a3a5a]"
                          />
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-slate-700">
                          {row.simulation.coveragePercent}%
                        </td>
                        <td
                          className={`py-3 px-3 text-right font-mono tabular-nums font-extrabold ${
                            row.proposedBudget === 0
                              ? 'text-slate-400'
                              : row.simulation.sroiRatio >= 2.0
                              ? 'text-emerald-700'
                              : row.simulation.sroiRatio >= 1.2
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {row.proposedBudget > 0 ? `${row.simulation.sroiRatio} : 1` : '—'}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                          ₹{row.simulation.pvBenefits}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap ${meta.badgeClass}`}
                          >
                            {meta.icon}
                            <span>{meta.label}</span>
                          </span>
                        </td>
                        {onSimulateSector && (
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                onSimulateSector(
                                  selectedVillage,
                                  row.sector,
                                  row.proposedBudget > 0
                                    ? row.proposedBudget
                                    : row.simulation.requiredBudget
                                )
                              }
                              className="text-[11px] font-bold text-[#1a3a5a] hover:underline whitespace-nowrap"
                            >
                              {row.proposedBudget > 0
                                ? language === 'kn'
                                  ? 'ವಿಶ್ಲೇಷಿಸಿ'
                                  : 'Inspect'
                                : language === 'kn'
                                ? 'ಸಿಮ್ಯುಲೇಟ್'
                                : 'Simulate'}
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart & Advisory Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                {t.gpdpChartTitle}
              </h3>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="sector"
                      fontSize={10}
                      tickLine={false}
                      tick={{ fill: '#334155', fontWeight: 600 }}
                    />
                    <YAxis fontSize={10} tickLine={false} tick={{ fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                      formatter={(val: any, name: any) => [`₹${val} L`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar
                      dataKey="EstNeed"
                      name={t.gpdpThNeed}
                      fill="#94a3b8"
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="Proposed"
                      name={t.gpdpThProposed}
                      fill="#1a3a5a"
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="SocialValuePV"
                      name={t.gpdpThPv}
                      fill="#16a34a"
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  {t.gpdpAdvisoryTitle}
                </h3>
                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 leading-relaxed space-y-2">
                  {portfolioSummary.totalProposed === 0 ? (
                    <p>{t.gpdpNoSimBanner}</p>
                  ) : portfolioSummary.insufficientAllocated.length > 0 ? (
                    <p>
                      {language === 'kn' ? (
                        <>
                          <strong>ಕೊರತೆ ಎಚ್ಚರಿಕೆ:</strong>{' '}
                          {portfolioSummary.insufficientAllocated
                            .map(
                              (s) =>
                                `${s.sector} (ಕೊರತೆ: ₹${s.simulation.shortfallLakhs} ಲಕ್ಷ)`
                            )
                            .join(', ')}{' '}
                          ಕನಿಷ್ಠ ಕಾರ್ಯಸಾಧ್ಯ ಮಿತಿಗಿಂತ ಕಡಿಮೆ ಅಥವಾ ಅಸಮರ್ಪಕ ಅನುದಾನ ಹೊಂದಿದೆ. ಅನುಮೋದನೆಗೆ ಮುನ್ನ ಬಜೆಟ್ ಹೆಚ್ಚಿಸಿ.
                        </>
                      ) : (
                        <>
                          <strong>Insufficient Allocations Flagged:</strong>{' '}
                          {portfolioSummary.insufficientAllocated
                            .map(
                              (s) =>
                                `${s.sector} (shortfall ₹${s.simulation.shortfallLakhs}L)`
                            )
                            .join(', ')}
                          . Raise allocations above minimum viable thresholds before Gram Sabha approval.
                        </>
                      )}
                    </p>
                  ) : portfolioSummary.partialAllocated.length > 0 ||
                    portfolioSummary.weightedCoverage < 75 ? (
                    <p>
                      {language === 'kn' ? (
                        <>
                          <strong>ಹಂತ ಹಂತದ ಯೋಜನೆ:</strong> ಪ್ರಸ್ತುತ ಸಿಮ್ಯುಲೇಶನ್‌ಗಳು ಗ್ರಾಮದ ಒಟ್ಟು ಕೊರತೆಯ {portfolioSummary.weightedCoverage}% ಪೂರೈಸುತ್ತವೆ. ಪೂರ್ಣ ಗ್ರಾಮ ವ್ಯಾಪ್ತಿಗೆ ₹{portfolioSummary.totalShortfall} ಲಕ್ಷ ಹೆಚ್ಚುವರಿ ಅನುದಾನ ಅಗತ್ಯವಿದೆ.
                        </>
                      ) : (
                        <>
                          <strong>Partial / Phased Coverage:</strong> Simulated sectors achieve{' '}
                          {portfolioSummary.weightedCoverage}% overall village coverage (SROI{' '}
                          {portfolioSummary.weightedSroi}:1). A total gap of ₹
                          {portfolioSummary.totalShortfall}L remains across remaining village needs.
                        </>
                      )}
                    </p>
                  ) : (
                    <p>
                      {language === 'kn' ? (
                        <>
                          <strong>ಅನುಮೋದನೆಗೆ ಸಿದ್ಧ:</strong> {selectedVillage.name} ಗ್ರಾಮದ ಸಿಮ್ಯುಲೇಟೆಡ್ ವಲಯಗಳು ಕನಿಷ್ಠ ಮಿತಿಯನ್ನು ಮೀರಿ {portfolioSummary.weightedCoverage}% ಕೊರತೆಯನ್ನು ಪೂರೈಸುತ್ತವೆ ({portfolioSummary.weightedSroi}:1 SROI).
                        </>
                      ) : (
                        <>
                          <strong>Council Ready:</strong> Simulated allocations for{' '}
                          {selectedVillage.name} meet viable thresholds, covering{' '}
                          {portfolioSummary.weightedCoverage}% of baseline deficits with a blended
                          portfolio SROI of {portfolioSummary.weightedSroi}:1.
                        </>
                      )}
                    </p>
                  )}

                  {portfolioSummary.overAllocatedSectors.length > 0 && (
                    <p className="text-amber-800 border-t border-slate-200 pt-2">
                      {language === 'kn'
                        ? `ಹೆಚ್ಚುವರಿ ಹಂಚಿಕೆ: ${portfolioSummary.overAllocatedSectors
                            .map((s) => s.sector)
                            .join(', ')} ವಲಯದಲ್ಲಿ ಅಗತ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚು ಹೂಡಿಕೆ ಇರುವುದರಿಂದ ಮರುಹಂಚಿಕೆ ಪರಿಗಣಿಸಿ.`
                        : `Over-Allocated Sectors: ${portfolioSummary.overAllocatedSectors
                            .map((s) => s.sector)
                            .join(', ')} exceed village demand. Consider shifting surplus funds to underfunded sectors.`}
                    </p>
                  )}
                </div>
              </div>

              <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-3 flex items-center justify-between">
                <span>Ref: GPDP-{selectedVillage.id}-{financialYear}</span>
                <span>MS-DSP Simulation-Driven GPDP</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* All 20 Gram Panchayats Consolidated Matrix */
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase text-[10px] tracking-wider">
                <th className="text-left py-2.5 px-3">{t.thVillage}</th>
                <th className="text-left py-2.5 px-3">{t.thDistrict}</th>
                <th className="text-left py-2.5 px-3">{t.thPrimaryGap}</th>
                <th className="text-center py-2.5 px-3">{t.gpdpSimulatedCountHeader}</th>
                <th className="text-right py-2.5 px-3">{t.gpdpTotalNeed}</th>
                <th className="text-right py-2.5 px-3">{t.gpdpTotalProposed}</th>
                <th className="text-right py-2.5 px-3">{t.gpdpThCoverage}</th>
                <th className="text-right py-2.5 px-3">{t.gpdpPortfolioSroi}</th>
                <th className="text-center py-2.5 px-3">{t.gpdpThStatus}</th>
                <th className="text-center py-2.5 px-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrixRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-500 text-xs">
                    {t.gpdpNoSimBanner}
                  </td>
                </tr>
              ) : (
                matrixRows.map((item) => {
                  const meta = getStatusMeta(item.status);
                  return (
                    <tr key={item.village.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-800 block">{item.village.name}</span>
                        <span className="text-[10px] text-slate-400">
                          {item.village.panchayat} · {item.village.id}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{item.village.district}</td>
                      <td className="py-3 px-3 font-semibold text-slate-700">
                        {item.village.primaryDeprivationSector}
                      </td>
                      <td className="py-3 px-3 text-center font-mono tabular-nums font-bold text-slate-700">
                        {item.simulatedCount} / {item.totalSectors}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                        ₹{item.totalNeed} L
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                        ₹{item.totalPlanned} L
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {item.avgCoverage}%
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono tabular-nums font-extrabold ${
                          item.totalPlanned === 0
                            ? 'text-slate-400'
                            : item.portfolioSroi >= 2.0
                            ? 'text-emerald-700'
                            : item.portfolioSroi >= 1.2
                            ? 'text-amber-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {item.totalPlanned > 0 ? `${item.portfolioSroi} : 1` : '—'}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap ${meta.badgeClass}`}
                        >
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVillageId(item.village.id);
                            setViewMode('single');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#1a3a5a] hover:underline whitespace-nowrap"
                        >
                          <span>{t.gpdpOpenPlanBtn}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media print {
              body * { visibility: hidden !important; }
              #gpdp-printable-dossier, #gpdp-printable-dossier * { visibility: visible !important; }
              #gpdp-printable-dossier {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
              }
            }
          `,
        }}
      />
    </div>
  );
}

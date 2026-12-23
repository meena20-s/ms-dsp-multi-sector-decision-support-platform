/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  FlaskConical,
  Layers,
  Loader2,
  Play,
  Printer,
  RefreshCw,
} from 'lucide-react';
import type { Chart, ChartConfiguration } from 'chart.js';
import jsPDF from 'jspdf';
import { villages } from '../data/villages';
import {
  BundleSimulationResult,
  CORE_FIVE_SECTORS,
  CorrectionMode,
} from '../utils/doubleBenefitEngine';
import { useLanguage } from '../context/LanguageContext';
import { ChartCanvas } from './ChartCanvas';

interface SavedBundleSummary {
  sim_id: string;
  village_id: string;
  village_name: string;
  sectors_json: string;
  horizon: number;
  discount_rate: number;
  mode: string;
  total_investment: number;
  naive_sroi: number;
  adjusted_sroi: number;
  inflation_pct: number;
  overlap_count: number;
  created_at: string;
}

interface StoredOverlapRow {
  id: number;
  sim_id: string;
  village_id: string;
  variable: string;
  sectors: string[];
  claimed_total: number;
  allowed_total: number;
  removed: number;
  created_at: string;
}

interface WorkedExampleResponse {
  variable: string;
  pool: number;
  sumClaimed: number;
  scale: number;
  inflationPct: number;
  adjustedClaims: {
    sector: string;
    variable: string;
    claimed: number;
    allowed: number;
    removed: number;
  }[];
}

export interface BundleAnalysisState {
  villageId: string;
  enabledSectors: Record<string, boolean>;
  budgets: Record<string, number>;
  horizon: number;
  discountRatePct: number;
  mode: CorrectionMode;
  result: BundleSimulationResult | null;
}

interface BundleAnalysisProps {
  state: BundleAnalysisState;
  onChangeState: React.Dispatch<React.SetStateAction<BundleAnalysisState>>;
}

export function BundleAnalysis({ state, onChangeState }: BundleAnalysisProps) {
  const { t } = useLanguage();
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedVars, setExpandedVars] = useState<Record<string, boolean>>({});
  const [savedRuns, setSavedRuns] = useState<SavedBundleSummary[]>([]);
  const [selectedLogSimId, setSelectedLogSimId] = useState<string | null>(null);
  const [selectedLogRows, setSelectedLogRows] = useState<StoredOverlapRow[]>([]);
  const [workedExample, setWorkedExample] = useState<WorkedExampleResponse | null>(null);
  const [loadingRuns, setLoadingRuns] = useState(false);
  const compareChartRef = useRef<Chart<'bar'> | null>(null);

  const selectedVillage = villages.find((v) => v.id === state.villageId) ?? villages[0];

  const loadSavedRuns = useCallback(async () => {
    setLoadingRuns(true);
    try {
      const res = await fetch('/api/simulations?limit=15');
      if (res.ok) {
        const data = await res.json();
        setSavedRuns(Array.isArray(data.simulations) ? data.simulations : []);
      }
    } catch {
      // Quietly keep current list on transient fetch errors
    } finally {
      setLoadingRuns(false);
    }
  }, []);

  useEffect(() => {
    loadSavedRuns();
  }, [loadSavedRuns]);

  const activeSectorsPayload = useMemo(
    () =>
      CORE_FIVE_SECTORS.filter((s) => state.enabledSectors[s]).map((s) => ({
        name: s,
        investment: Math.max(1, Number(state.budgets[s]) || 25),
      })),
    [state.enabledSectors, state.budgets]
  );

  const handleRunBundle = async (overrideMode?: CorrectionMode) => {
    if (activeSectorsPayload.length === 0) {
      setError('Select at least one infrastructure sector to run bundle analysis.');
      return;
    }

    setIsRunning(true);
    setError(null);
    try {
      const res = await fetch('/api/simulate-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          village_id: state.villageId,
          sectors: activeSectorsPayload,
          horizon: state.horizon,
          discount_rate: state.discountRatePct / 100,
          mode: overrideMode ?? state.mode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      onChangeState((prev) => ({
        ...prev,
        mode: overrideMode ?? prev.mode,
        result: data as BundleSimulationResult,
      }));
      // Automatically expand the first overlapping variable for immediate inspection
      if (Array.isArray(data.overlaps) && data.overlaps.length > 0) {
        setExpandedVars({ [data.overlaps[0].variable]: true });
      } else {
        setExpandedVars({});
      }
      await loadSavedRuns();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to execute bundle simulation.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleLoadWorkedExample = async () => {
    setError(null);
    try {
      const res = await fetch('/api/worked-example');
      if (!res.ok) throw new Error('Failed to load worked example.');
      const data = (await res.json()) as WorkedExampleResponse;
      setWorkedExample(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch worked example.');
    }
  };

  const handleViewOverlapLog = async (simId: string) => {
    if (selectedLogSimId === simId) {
      setSelectedLogSimId(null);
      setSelectedLogRows([]);
      return;
    }
    try {
      const res = await fetch(`/api/overlaps/${encodeURIComponent(simId)}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedLogSimId(simId);
        setSelectedLogRows(Array.isArray(data.overlaps) ? data.overlaps : []);
      }
    } catch {
      setError('Unable to fetch stored Overlap_Log records.');
    }
  };

  const handleSectorToggle = (sector: string) => {
    onChangeState((prev) => ({
      ...prev,
      enabledSectors: {
        ...prev.enabledSectors,
        [sector]: !prev.enabledSectors[sector],
      },
    }));
  };

  const handleBudgetChange = (sector: string, value: number) => {
    onChangeState((prev) => ({
      ...prev,
      budgets: {
        ...prev.budgets,
        [sector]: Math.max(1, Math.min(500, Number(value) || 1)),
      },
    }));
  };

  // Chart.js Config 1: Naive vs Adjusted SROI (per sector + bundle)
  const compareChartConfig = useMemo<ChartConfiguration<'bar'> | null>(() => {
    if (!state.result) return null;
    const labels = [...state.result.perSector.map((s) => s.sector), 'Bundle Total'];
    const naiveValues = [...state.result.perSector.map((s) => s.naiveSroi), state.result.bundle.naiveSroi];
    const adjustedValues = [
      ...state.result.perSector.map((s) => s.adjustedSroi),
      state.result.bundle.adjustedSroi,
    ];

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Naive SROI (x)',
            data: naiveValues,
            backgroundColor: '#94a3b8',
            borderRadius: 4,
            barPercentage: 0.78,
            categoryPercentage: 0.65,
          },
          {
            label: 'Adjusted SROI (x)',
            data: adjustedValues,
            backgroundColor: '#1a3a5a',
            borderRadius: 4,
            barPercentage: 0.78,
            categoryPercentage: 0.65,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12, font: { size: 12 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.parsed.y).toFixed(2)}:1`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'SROI Ratio (x)', font: { size: 11 } },
            grid: { color: 'rgba(148, 163, 184, 0.25)' },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
        },
      },
    };
  }, [state.result]);

  // Chart.js Config 2: Claimed vs Allowed vs Pool by Variable
  const poolChartConfig = useMemo<ChartConfiguration<'bar'> | null>(() => {
    if (!state.result) return null;
    const vars = state.result.allVariables;
    return {
      type: 'bar',
      data: {
        labels: vars.map((v) => v.variableName),
        datasets: [
          {
            label: 'Claimed Total (Rs L)',
            data: vars.map((v) => v.claimedTotal),
            backgroundColor: '#d97706',
            borderRadius: 4,
          },
          {
            label: 'Allowed Total (Rs L)',
            data: vars.map((v) => v.allowedTotal),
            backgroundColor: '#16a34a',
            borderRadius: 4,
          },
          {
            label: 'Village Pool Cap (Rs L)',
            data: vars.map((v) => v.poolTotal),
            backgroundColor: '#cbd5e1',
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12, font: { size: 12 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: Rs ${Number(ctx.parsed.y).toFixed(2)} L`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Rs Lakhs (Undiscounted Sum)', font: { size: 11 } },
            grid: { color: 'rgba(148, 163, 184, 0.25)' },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 }, maxRotation: 25, minRotation: 0 },
          },
        },
      },
    };
  }, [state.result]);

  // Chart.js Config 3: Annual Benefit Flow (Years 1..T)
  const streamChartConfig = useMemo<ChartConfiguration<'line'> | null>(() => {
    if (!state.result) return null;
    const rows = state.result.yearlyTotals;
    return {
      type: 'line',
      data: {
        labels: rows.map((r) => `Year ${r.year}`),
        datasets: [
          {
            label: 'Naive Annual Benefit (Rs L)',
            data: rows.map((r) => r.naive),
            borderColor: '#dc2626',
            backgroundColor: 'rgba(220, 38, 38, 0.08)',
            borderDash: [5, 5],
            tension: 0.25,
            fill: true,
            pointRadius: 4,
          },
          {
            label: 'Corrected Annual Benefit (Rs L)',
            data: rows.map((r) => r.adjusted),
            borderColor: '#1a3a5a',
            backgroundColor: 'rgba(26, 58, 90, 0.10)',
            tension: 0.25,
            fill: true,
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12, font: { size: 12 } } },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: Rs ${Number(ctx.parsed.y).toFixed(2)} L`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Rs Lakhs / Year', font: { size: 11 } },
            grid: { color: 'rgba(148, 163, 184, 0.25)' },
          },
          x: {
            grid: { display: false },
          },
        },
      },
    };
  }, [state.result]);

  const handleDownloadPdf = () => {
    if (!state.result) return;
    const r = state.result;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // Header
    doc.setFillColor(26, 58, 90);
    doc.rect(0, 0, 210, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('MS-DSP Cross-Sector Double-Benefit Detection Report', 14, 11);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Village: ${r.villageName} (${r.district} District) | Run ID: ${r.simId || 'N/A'}`, 14, 18);

    // Summary metrics
    let y = 34;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('1. Bundle SROI Summary', 14, y);
    y += 7;
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Investment: Rs ${r.bundle.totalInvestment.toFixed(2)} Lakhs`, 14, y);
    doc.text(`Naive Bundle SROI: ${r.bundle.naiveSroi.toFixed(2)} : 1`, 85, y);
    doc.text(`Adjusted Bundle SROI: ${r.bundle.adjustedSroi.toFixed(2)} : 1`, 142, y);
    y += 6;
    doc.text(`Inflation Removed: ${r.bundle.inflationPct.toFixed(1)}%`, 14, y);
    doc.text(`Double-Counted PV Removed: Rs ${r.bundle.removedPv.toFixed(2)} Lakhs`, 85, y);
    doc.text(`Overlaps Detected: ${r.overlaps.length}`, 152, y);

    // Embed Chart.js snapshot (Naive vs Adjusted SROI)
    if (compareChartRef.current) {
      y += 8;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('2. Before / After SROI Comparison Chart (Chart.js)', 14, y);
      y += 4;
      const chartImg = compareChartRef.current.toBase64Image('image/png', 1);
      doc.addImage(chartImg, 'PNG', 14, y, 182, 68);
      y += 74;
    } else {
      y += 10;
    }

    // Overlap Summary Table
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Overlap Summary Table (Rs Lakhs, Total Across Horizon)', 14, y);
    y += 6;
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y - 4, 182, 7, 'F');
    doc.setFontSize(8.5);
    doc.text('Variable', 16, y);
    doc.text('Sectors Involved', 64, y);
    doc.text('Claimed', 128, y, { align: 'right' });
    doc.text('Allowed', 154, y, { align: 'right' });
    doc.text('Removed', 180, y, { align: 'right' });
    doc.text('Infl.%', 194, y, { align: 'right' });
    y += 6;
    doc.setFont('helvetica', 'normal');

    if (r.overlaps.length === 0) {
      doc.text('No overlapping benefit variables detected.', 16, y);
      y += 7;
    } else {
      for (const ov of r.overlaps) {
        if (y > 265) {
          doc.addPage();
          y = 20;
        }
        doc.text(ov.variableName.slice(0, 26), 16, y);
        doc.text(ov.sectors.join(', ').slice(0, 34), 64, y);
        doc.text(ov.claimed.toFixed(2), 128, y, { align: 'right' });
        doc.text(ov.allowed.toFixed(2), 154, y, { align: 'right' });
        doc.text(ov.removed.toFixed(2), 180, y, { align: 'right' });
        doc.text(`${ov.inflationPct.toFixed(1)}%`, 194, y, { align: 'right' });
        y += 6;
      }
    }

    // Required single-line correction mode & assumptions statement
    y += 6;
    if (y > 272) {
      doc.addPage();
      y = 20;
    }
    doc.setDrawColor(203, 213, 225);
    doc.line(14, y - 3, 196, y - 3);
    doc.setFontSize(8.2);
    doc.setTextColor(71, 85, 105);
    doc.text(r.assumptionsNote, 14, y + 2, { maxWidth: 182 });

    doc.save(`MSDSP_Bundle_Report_${r.villageName}_${r.simId || 'latest'}.pdf`);
  };

  const result = state.result;

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>5 Core Sectors</span>
            <span aria-hidden="true">·</span>
            <span>SQLite Audit Log</span>
            <span aria-hidden="true">·</span>
            <span>Chart.js Analytics</span>
          </div>
          <h2 className="text-xl font-bold text-[#1a3a5a]">{t.bundleTitle}</h2>
          <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">{t.bundleSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleLoadWorkedExample}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{t.bundleWorkedExampleBtn}</span>
          </button>
          {result && (
            <>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1a3a5a] hover:bg-[#102a43] rounded-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.bundleExportPdfBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                title="Print report"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bundle Configuration Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Gram Panchayat</label>
            <select
              value={state.villageId}
              onChange={(e) => onChangeState((prev) => ({ ...prev, villageId: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3a5a]/25"
            >
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.district})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{t.bundleModeLabel}</label>
            <select
              value={state.mode}
              onChange={(e) =>
                onChangeState((prev) => ({ ...prev, mode: e.target.value as CorrectionMode }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#1a3a5a]/25"
            >
              <option value="cap_and_prorate">{t.bundleModeA}</option>
              <option value="coefficient_matrix">{t.bundleModeB}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{t.bundleHorizonLabel}</label>
            <input
              type="number"
              min={1}
              max={15}
              value={state.horizon}
              onChange={(e) =>
                onChangeState((prev) => ({
                  ...prev,
                  horizon: Math.max(1, Math.min(15, Number(e.target.value) || 5)),
                }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1a3a5a]/25"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{t.bundleDiscountLabel}</label>
            <input
              type="number"
              step={0.5}
              min={0}
              max={15}
              value={state.discountRatePct}
              onChange={(e) =>
                onChangeState((prev) => ({
                  ...prev,
                  discountRatePct: Math.max(0, Math.min(15, Number(e.target.value) || 0)),
                }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1a3a5a]/25"
            />
          </div>
        </div>

        {/* 5 Sectors Selection & Budgets */}
        <div className="pt-2 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-700 mb-3">
            Select sectors and investments (Rs Lakhs) for {selectedVillage.name}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {CORE_FIVE_SECTORS.map((sec) => {
              const enabled = Boolean(state.enabledSectors[sec]);
              const isPrimary = sec === selectedVillage.primaryDeprivationSector;
              return (
                <div
                  key={sec}
                  className={`border rounded-md p-3 transition-colors ${
                    enabled ? 'border-[#1a3a5a] bg-slate-50/70' : 'border-slate-200 bg-white opacity-75'
                  }`}
                >
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => handleSectorToggle(sec)}
                      className="mt-0.5 accent-[#1a3a5a]"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{sec}</div>
                      {isPrimary && (
                        <div className="text-[11px] text-[#800000] font-medium">Primary gap</div>
                      )}
                    </div>
                  </label>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-500">Rs</span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      disabled={!enabled}
                      value={state.budgets[sec] ?? 30}
                      onChange={(e) => handleBudgetChange(sec, Number(e.target.value))}
                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded font-mono tabular-nums bg-white disabled:bg-slate-100"
                    />
                    <span className="text-[11px] text-slate-500">L</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-500 tabular-nums">
            {activeSectorsPayload.length} sectors selected · Total planned investment:{' '}
            <span className="font-mono font-semibold text-slate-800">
              Rs {activeSectorsPayload.reduce((s, r) => s + r.investment, 0).toFixed(1)} Lakhs
            </span>
          </div>
          <button
            type="button"
            disabled={isRunning || activeSectorsPayload.length === 0}
            onClick={() => handleRunBundle()}
            className="px-5 py-2.5 bg-[#1a3a5a] hover:bg-[#102a43] text-white text-sm font-semibold rounded-md flex items-center gap-2 disabled:opacity-50 cursor-pointer transition-colors"
          >
            {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
            <span>{t.bundleRunBtn}</span>
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Worked Example Verification Drawer */}
      {workedExample && (
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-[#1a3a5a]">
                Worked Example Verification (Rs lakh/year)
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Variable <span className="font-mono font-semibold">{workedExample.variable}</span> · Village pool ={' '}
                <span className="font-mono font-semibold tabular-nums">{workedExample.pool.toFixed(1)}</span> · Sum claimed ={' '}
                <span className="font-mono font-semibold tabular-nums">{workedExample.sumClaimed.toFixed(1)}</span> · Mode A scale ={' '}
                <span className="font-mono font-semibold tabular-nums">{workedExample.scale.toFixed(4)}</span> · Inflation ={' '}
                <span className="font-mono font-semibold tabular-nums">{workedExample.inflationPct.toFixed(1)}%</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWorkedExample(null)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="text-left py-2 pr-4 font-semibold">Sector</th>
                  <th className="text-left py-2 pr-4 font-semibold">Benefit Variable</th>
                  <th className="text-right py-2 px-3 font-semibold">Claimed</th>
                  <th className="text-right py-2 px-3 font-semibold">Allowed</th>
                  <th className="text-right py-2 pl-3 font-semibold">Removed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {workedExample.adjustedClaims.map((row) => (
                  <tr key={`${row.sector}-${row.variable}`}>
                    <td className="py-2 pr-4 font-sans font-medium text-slate-800">{row.sector}</td>
                    <td className="py-2 pr-4 text-slate-600">{row.variable}</td>
                    <td className="py-2 px-3 text-right">{row.claimed.toFixed(3)}</td>
                    <td className="py-2 px-3 text-right text-emerald-700 font-semibold">
                      {row.allowed.toFixed(3)}
                    </td>
                    <td className="py-2 pl-3 text-right text-amber-700">{row.removed.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Results View */}
      {!result ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-3">
          <Layers className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            Select sectors above and run bundle analysis to inspect overlaps.
          </p>
          <p className="text-xs text-slate-500 max-w-lg mx-auto">
            Each run executes the Benefit Tagger, Overlap Detector, Attribution Corrector, and discounted PV engine on the server, saving audit rows directly to SQLite.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Warning Banner BEFORE Sector Comparison */}
          {result.overlaps.length > 0 ? (
            <div className="bg-amber-50 border border-amber-300 rounded-lg px-5 py-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-amber-950">
                  {t.bundleWarningBanner.replace('{count}', String(result.overlaps.length))}
                </p>
                <p className="text-xs text-amber-800">{result.assumptionsNote}</p>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-5 py-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <p className="text-sm font-semibold text-emerald-900">{t.bundleNoOverlapBanner}</p>
            </div>
          )}

          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">{t.bundleNaiveSroi}</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-700 mt-1">
                {result.bundle.naiveSroi.toFixed(2)} : 1
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                PV Rs {result.bundle.naivePv.toFixed(1)} L
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">{t.bundleAdjustedSroi}</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#1a3a5a] mt-1">
                {result.bundle.adjustedSroi.toFixed(2)} : 1
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                PV Rs {result.bundle.adjustedPv.toFixed(1)} L
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">{t.bundleInflationPct}</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-1">
                {result.bundle.inflationPct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Naive / Adjusted - 1</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">{t.bundleRemovedPv}</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-rose-700 mt-1">
                Rs {result.bundle.removedPv.toFixed(1)} L
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {result.overlaps.length} overlapping variables
              </div>
            </div>
          </div>

          {/* Chart.js Dashboard Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3">{t.bundleChartCompareTitle}</h3>
              <div className="h-72">
                {compareChartConfig && (
                  <ChartCanvas
                    config={compareChartConfig}
                    onChartReady={(chart) => {
                      compareChartRef.current = chart;
                    }}
                  />
                )}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3">{t.bundleChartPoolTitle}</h3>
              <div className="h-72">
                {poolChartConfig && <ChartCanvas config={poolChartConfig} />}
              </div>
            </div>
          </div>

          {/* Chart.js Dashboard Row 2 */}
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">{t.bundleChartStreamTitle}</h3>
            <div className="h-64">
              {streamChartConfig && <ChartCanvas config={streamChartConfig} />}
            </div>
          </div>

          {/* Expandable Overlap Summary Table */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{t.bundleOverlapTableTitle}</h3>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {result.simId ? `SQLite ID: ${result.simId}` : ''}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="text-left py-2.5 px-4 font-semibold">{t.bundleThVariable}</th>
                    <th className="text-left py-2.5 px-4 font-semibold">{t.bundleThSectors}</th>
                    <th className="text-right py-2.5 px-4 font-semibold">{t.bundleThClaimed}</th>
                    <th className="text-right py-2.5 px-4 font-semibold">{t.bundleThAllowed}</th>
                    <th className="text-right py-2.5 px-4 font-semibold">{t.bundleThRemoved}</th>
                    <th className="text-right py-2.5 px-4 font-semibold">Inflation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.overlaps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                        No overlapping variables detected. All sector claims passed through unchanged.
                      </td>
                    </tr>
                  ) : (
                    result.overlaps.map((ov) => {
                      const isExpanded = Boolean(expandedVars[ov.variable]);
                      return (
                        <React.Fragment key={ov.variable}>
                          <tr
                            onClick={() =>
                              setExpandedVars((prev) => ({ ...prev, [ov.variable]: !prev[ov.variable] }))
                            }
                            className="hover:bg-slate-50 cursor-pointer"
                          >
                            <td className="py-2.5 px-4 font-semibold text-slate-900 flex items-center gap-1.5">
                              {isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                              )}
                              <span>{ov.variableName}</span>
                            </td>
                            <td className="py-2.5 px-4 text-slate-600">{ov.sectors.join(', ')}</td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                              {ov.claimed.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                              {ov.allowed.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-rose-700 font-semibold">
                              {ov.removed.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-700">
                              {ov.inflationPct.toFixed(1)}%
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-slate-50/70">
                              <td colSpan={6} className="px-8 py-3">
                                <div className="text-[11px] text-slate-500 mb-2">
                                  Village annual pool ceiling:{' '}
                                  <span className="font-mono font-semibold text-slate-800">
                                    Rs {ov.poolPerYear.toFixed(2)} L/yr
                                  </span>{' '}
                                  ({result.horizon}-yr cap: Rs {ov.poolTotal.toFixed(2)} L)
                                </div>
                                <table className="w-full text-[11px]">
                                  <thead>
                                    <tr className="text-slate-500 border-b border-slate-200">
                                      <th className="text-left py-1">Sector Claim</th>
                                      <th className="text-right py-1">Naive (Rs L)</th>
                                      <th className="text-right py-1">Adjusted (Rs L)</th>
                                      <th className="text-right py-1">Removed (Rs L)</th>
                                      <th className="text-right py-1">Retention Factor</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200/60 font-mono tabular-nums">
                                    {ov.bySector.map((s) => (
                                      <tr key={s.sector}>
                                        <td className="py-1 font-sans text-slate-800">{s.sector}</td>
                                        <td className="py-1 text-right">{s.claimed.toFixed(3)}</td>
                                        <td className="py-1 text-right text-emerald-700">{s.allowed.toFixed(3)}</td>
                                        <td className="py-1 text-right text-rose-700">{s.removed.toFixed(3)}</td>
                                        <td className="py-1 text-right">{s.scaleFactor.toFixed(4)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Saved SQLite Bundle History */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#1a3a5a]" />
            <h3 className="text-sm font-bold text-slate-900">{t.bundleHistoryTitle}</h3>
          </div>
          <button
            type="button"
            onClick={loadSavedRuns}
            className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingRuns ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
        {savedRuns.length === 0 ? (
          <div className="p-6 text-xs text-slate-500 text-center">
            No bundle runs logged to SQLite yet. Run an analysis above to record rows in Simulation_History and Overlap_Log.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="text-left py-2 px-4 font-semibold">Village</th>
                  <th className="text-left py-2 px-4 font-semibold">Mode</th>
                  <th className="text-right py-2 px-4 font-semibold">Invest. (Rs L)</th>
                  <th className="text-right py-2 px-4 font-semibold">Naive SROI</th>
                  <th className="text-right py-2 px-4 font-semibold">Adj. SROI</th>
                  <th className="text-right py-2 px-4 font-semibold">Inflation</th>
                  <th className="text-right py-2 px-4 font-semibold">Overlaps</th>
                  <th className="text-right py-2 px-4 font-semibold">Log</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {savedRuns.map((run) => (
                  <React.Fragment key={run.sim_id}>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2 px-4">
                        <div className="font-semibold text-slate-900">{run.village_name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{run.sim_id}</div>
                      </td>
                      <td className="py-2 px-4 text-slate-600">
                        {run.mode === 'cap_and_prorate' ? 'Mode A' : 'Mode B'}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {run.total_investment.toFixed(1)}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">
                        {run.naive_sroi.toFixed(2)}:1
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums font-semibold text-[#1a3a5a]">
                        {run.adjusted_sroi.toFixed(2)}:1
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums text-amber-700">
                        {run.inflation_pct.toFixed(1)}%
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums">{run.overlap_count}</td>
                      <td className="py-2 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleViewOverlapLog(run.sim_id)}
                          className="text-[#1a3a5a] hover:underline font-semibold cursor-pointer"
                        >
                          {selectedLogSimId === run.sim_id ? 'Hide' : 'Inspect'}
                        </button>
                      </td>
                    </tr>
                    {selectedLogSimId === run.sim_id && (
                      <tr className="bg-slate-50">
                        <td colSpan={8} className="px-6 py-3">
                          {selectedLogRows.length === 0 ? (
                            <span className="text-slate-500">No Overlap_Log entries for this run.</span>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {selectedLogRows.map((row) => (
                                <div
                                  key={row.id}
                                  className="text-[11px] bg-white border border-slate-200 rounded px-3 py-2 flex items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-mono font-semibold text-slate-800">{row.variable}</span>
                                    <span className="text-slate-500"> · {row.sectors.join(', ')}</span>
                                  </div>
                                  <div className="font-mono tabular-nums shrink-0 text-slate-700">
                                    {row.claimed_total.toFixed(1)} → {row.allowed_total.toFixed(1)} (-
                                    {row.removed.toFixed(1)})
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

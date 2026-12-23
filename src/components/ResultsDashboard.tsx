/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Download, TrendingUp, TrendingDown, Users, Wallet, CheckCircle2, Award, Landmark, Printer, Loader2, FileText, AlertCircle, AlertTriangle, Sparkles, Check } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { SimulationResult, SufficiencyStatus, simulateSROI } from '../utils/sroiEngine';
import { Village } from '../data/villages';
import { useLanguage } from '../context/LanguageContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ResultsDashboardProps {
  result: SimulationResult;
  village: Village;
}

export function ResultsDashboard({ result, village }: ResultsDashboardProps) {
  const { t, language } = useLanguage();
  const dashboardRef = useRef<HTMLDivElement>(null);
  
  // PDF download state feedback
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'rendering' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');



  // 1. Data for Before vs After Graph
  const chartData = result.metrics.map(m => ({
    name: m.label,
    Baseline: m.before,
    Simulation: parseFloat(m.after.toFixed(2)),
    unit: m.unit
  }));

  // 2. Data for Cross-Sector SROI Comparison Graph
  const sectorsToCompare = ['Rural Roads', 'Drinking Water', 'Micro-Irrigation', 'Solar Microgrids', 'Cold Storage'];
  const comparisonData = sectorsToCompare.map(sec => {
    // Run SROI simulation for alternative sectors with matching village and budget
    const isCurrent = sec === result.sector;
    const sroiVal = isCurrent ? result.sroiRatio : simulateSROI(village, sec, result.investment).sroiRatio;
    return {
      sectorName: sec,
      sroi: sroiVal,
      isCurrent: isCurrent
    };
  });

  // Find the highest-returning sector for this village
  const sortedComparisons = [...comparisonData].sort((a, b) => b.sroi - a.sroi);
  const highestSector = sortedComparisons[0];
  const isHighestSelected = result.sector === highestSector.sectorName;

  const getSufficiencyMeta = (status: SufficiencyStatus) => {
    switch (status) {
      case 'outstanding':
        return {
          label: t.tierOutstanding,
          tone: 'emerald' as const,
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          panelClass: 'bg-emerald-50/50 border-emerald-200 text-emerald-950',
          barColor: 'bg-emerald-600',
          textClass: 'text-emerald-800',
          icon: <Award className="w-5 h-5 text-emerald-700" />,
        };
      case 'highly_favorable':
        return {
          label: t.tierHighlyFavorable,
          tone: 'emerald' as const,
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          panelClass: 'bg-emerald-50/50 border-emerald-200 text-emerald-950',
          barColor: 'bg-emerald-600',
          textClass: 'text-emerald-700',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
        };
      case 'sufficient':
        return {
          label: t.tierSufficient,
          tone: 'sky' as const,
          badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
          panelClass: 'bg-sky-50/50 border-sky-200 text-sky-950',
          barColor: 'bg-sky-600',
          textClass: 'text-sky-800',
          icon: <CheckCircle2 className="w-5 h-5 text-sky-700" />,
        };
      case 'partially_sufficient':
        return {
          label: t.tierPartiallySufficient,
          tone: 'amber' as const,
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          panelClass: 'bg-amber-50/60 border-amber-200 text-amber-950',
          barColor: 'bg-amber-500',
          textClass: 'text-amber-700',
          icon: <AlertCircle className="w-5 h-5 text-amber-600" />,
        };
      case 'over_allocated':
        return {
          label: t.tierOverAllocated,
          tone: 'amber' as const,
          badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
          panelClass: 'bg-amber-50/60 border-amber-200 text-amber-950',
          barColor: 'bg-amber-600',
          textClass: 'text-amber-800',
          icon: <TrendingDown className="w-5 h-5 text-amber-700" />,
        };
      case 'insufficient':
      default:
        return {
          label: t.tierInsufficient,
          tone: 'rose' as const,
          badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
          panelClass: 'bg-rose-50/60 border-rose-200 text-rose-950',
          barColor: 'bg-rose-600',
          textClass: 'text-rose-700',
          icon: <AlertTriangle className="w-5 h-5 text-rose-600" />,
        };
    }
  };

  const sufficiencyMeta = getSufficiencyMeta(result.sufficiencyStatus);

  // 3. Generate Smart Recommendation Strategy
  const generateRecommendationText = () => {
    const isPrimaryDeprivation = result.sector.toLowerCase() === village.primaryDeprivationSector.toLowerCase();
    const isKn = language === 'kn';

    let priorityLevel = isKn ? 'ಸಾಮಾನ್ಯ ಕ್ರಮ' : 'Standard Action';
    let priorityBadgeColor = 'bg-blue-100 text-blue-800 border-blue-200';

    if (result.sufficiencyStatus === 'insufficient') {
      priorityLevel = isKn ? 'ಬಜೆಟ್ ಅಸಮರ್ಪಕ — ಪರಿಷ್ಕರಣೆ ಅಗತ್ಯ' : 'Insufficient Budget — Revision Required';
      priorityBadgeColor = 'bg-rose-100 text-rose-800 border-rose-200';
    } else if (result.sufficiencyStatus === 'partially_sufficient') {
      priorityLevel = isKn ? 'ಭಾಗಶಃ ಅನುದಾನ — ಹಂತ ಹಂತದ ಕ್ರಮ' : 'Partial Funding — Phased Allocation';
      priorityBadgeColor = 'bg-amber-100 text-amber-800 border-amber-200';
    } else if (result.sufficiencyStatus === 'over_allocated') {
      priorityLevel = isKn ? 'ಹೆಚ್ಚುವರಿ ಬಜೆಟ್ — ಮರುಹಂಚಿಕೆ ಶಿಫಾರಸು' : 'Over-Allocated — Reallocation Advised';
      priorityBadgeColor = 'bg-amber-100 text-amber-800 border-amber-200';
    } else if (result.sroiRatio >= 4.0 && isPrimaryDeprivation) {
      priorityLevel = isKn ? 'ತಕ್ಷಣದ ಆದ್ಯತೆಯ ಕ್ರಮ' : 'Immediate Priority Action';
      priorityBadgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-200';
    } else if (result.sroiRatio >= 3.0 || isPrimaryDeprivation) {
      priorityLevel = isKn ? 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆಯ ಕ್ರಮ' : 'High Priority Action';
      priorityBadgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }

    let justificationHeader = '';
    let recommendationBody = '';

    if (isKn) {
      if (result.sufficiencyStatus === 'insufficient') {
        justificationHeader = `ಪ್ರಸ್ತಾವಿತ ₹${result.investment} ಲಕ್ಷ ಬಜೆಟ್ ${village.name} ಗ್ರಾಮದ ${result.sector} ಅಗತ್ಯಕ್ಕೆ ಅಸಮರ್ಪಕವಾಗಿದೆ (ಪೂರ್ಣ ಅಗತ್ಯ: ₹${result.requiredBudget} ಲಕ್ಷ, ಕನಿಷ್ಠ ಕಾರ್ಯಸಾಧ್ಯ ಮಿತಿ: ₹${result.minimumViableBudget} ಲಕ್ಷ).`;
        recommendationBody = `ಈ ಬಜೆಟ್‌ನಿಂದ ಗ್ರಾಮದ ಕೊರತೆಯ ಕೇವಲ ${result.coveragePercent}% ಮಾತ್ರ ಪೂರೈಸಲು ಸಾಧ್ಯವಾಗುತ್ತದೆ ಮತ್ತು SROI ಅನುಪಾತವು ${result.sroiRatio}:1 ಕ್ಕೆ ಇಳಿಯುತ್ತದೆ. ಪೂರ್ಣ ಪ್ರಮಾಣದ ಯೋಜನೆಯನ್ನು ಕಾರ್ಯಗತಗೊಳಿಸಲು ಹೆಚ್ಚುವರಿ ₹${result.shortfallLakhs} ಲಕ್ಷ ಅನುದಾನವನ್ನು (ಅಥವಾ ಕನಿಷ್ಠ ₹${result.minimumViableBudget} ಲಕ್ಷ ಮೂಲಸೌಕರ್ಯ ಆರಂಭಿಕ ಮಿತಿಯನ್ನು) ಸೇರಿಸುವಂತೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.`;
      } else if (result.sufficiencyStatus === 'partially_sufficient') {
        justificationHeader = `₹${result.investment} ಲಕ್ಷ ಬಜೆಟ್ ಕನಿಷ್ಠ ಕಾರ್ಯಸಾಧ್ಯ ಮಿತಿಯನ್ನು (₹${result.minimumViableBudget} ಲಕ್ಷ) ಪೂರೈಸುತ್ತದೆ, ಆದರೆ ಪೂರ್ಣ ಗ್ರಾಮ ವ್ಯಾಪ್ತಿಗೆ ಭಾಗಶಃ ಸಾಕಷ್ಟಿದೆ (${result.coveragePercent}% ಪೂರೈಕೆ).`;
        recommendationBody = `ಈ ಹಂಚಿಕೆಯು ${result.sroiRatio}:1 SROI (₹${result.pvBenefits} ಲಕ್ಷ ಸಾಮಾಜಿಕ ಮೌಲ್ಯ) ನೀಡುತ್ತದೆ. ಉಳಿದ ₹${result.shortfallLakhs} ಲಕ್ಷ ಕೊರತೆಯನ್ನು ಮುಂದಿನ ಹಂತದ ಅನುದಾನದಲ್ಲಿ ಭರಿಸುವುದರಿಂದ ಪೂರ್ಣ ಫಲಿತಾಂಶ ದೊರೆಯುತ್ತದೆ.`;
      } else if (result.sufficiencyStatus === 'over_allocated') {
        justificationHeader = `₹${result.investment} ಲಕ್ಷ ಹಂಚಿಕೆಯು ${village.name} ಗ್ರಾಮದ ಅಂದಾಜು ${result.sector} ಅಗತ್ಯಕ್ಕಿಂತ (₹${result.requiredBudget} ಲಕ್ಷ) ₹${result.surplusLakhs} ಲಕ್ಷ ಹೆಚ್ಚುವರಿಯಾಗಿದೆ.`;
        recommendationBody = `ಅಗತ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಬಂಡವಾಳದಿಂದ SROI ಅನುಪಾತವು ${result.sroiRatio}:1 ಕ್ಕೆ ಕುಸಿಯುತ್ತದೆ. ಈ ವಲಯವನ್ನು ₹${result.requiredBudget} ಲಕ್ಷಕ್ಕೆ ಮಿತಿಗೊಳಿಸಿ, ಉಳಿಯುವ ₹${result.surplusLakhs} ಲಕ್ಷವನ್ನು ${highestSector.sectorName} ಅಥವಾ ${village.primaryDeprivationSector} ವಲಯಕ್ಕೆ ತಿರುಗಿಸಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.`;
      } else {
        justificationHeader = isPrimaryDeprivation
          ? `ಈ ಹಸ್ತಕ್ಷೇಪವು ಅತ್ಯಂತ ಕಾರ್ಯತಂತ್ರದ್ದಾಗಿದ್ದು, ${village.name} ಗ್ರಾಮದ ಪ್ರಮುಖ ಕೊರತೆಯನ್ನು (${village.primaryDeprivationSector}) ನೇರವಾಗಿ ಪರಿಹರಿಸುತ್ತದೆ.`
          : `ಹಸ್ತಕ್ಷೇಪವು ${result.sector} ವಲಯವನ್ನು ಗುರಿಯಾಗಿಸಿದೆ (ಗ್ರಾಮದ ಕೊರತೆ ಪೂರೈಕೆ: ${result.coveragePercent}%), ಆದರೆ ಗ್ರಾಮದ ಪ್ರಮುಖ ಕೊರತೆಯು ${village.primaryDeprivationSector} ಆಗಿದೆ.`;

        recommendationBody = isHighestSelected
          ? `${result.sector} ವಲಯದಲ್ಲಿ ₹${result.investment} ಲಕ್ಷ ಹೂಡಿಕೆ ಮಾಡುವುದರಿಂದ ${result.coveragePercent}% ಕೊರತೆಯನ್ನು ಪೂರೈಸಿ ${result.sroiRatio}:1 ನ ಅತ್ಯುತ್ತಮ SROI (₹${result.pvBenefits} ಲಕ್ಷ 5-ವರ್ಷದ ಮೌಲ್ಯ) ದೊರೆಯುತ್ತದೆ. ಈ ಬಜೆಟ್ ಹಂಚಿಕೆಯನ್ನು ಅನುಮೋದಿಸಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.`
          : `${result.sector} ಹೂಡಿಕೆಯು ${result.sroiRatio}:1 ರ ಸಾಕಷ್ಟು SROI ನೀಡುತ್ತಿದ್ದರೂ, ${highestSector.sectorName} ವಲಯದಲ್ಲಿ ಹೂಡಿಕೆ ಮಾಡುವುದರಿಂದ ಇನ್ನೂ ಹೆಚ್ಚಿನ ಸಾಮಾಜಿಕ ಲಾಭ (${highestSector.sroi}:1) ದೊರೆಯುತ್ತದೆ.`;
      }
    } else {
      if (result.sufficiencyStatus === 'insufficient') {
        justificationHeader = `Proposed ₹${result.investment} Lakhs is NOT sufficient for ${result.sector} in ${village.name} (Estimated Need: ₹${result.requiredBudget} Lakhs; Minimum Viable Floor: ₹${result.minimumViableBudget} Lakhs).`;
        recommendationBody = `At ₹${result.investment} Lakhs, the allocation falls ${result.investment < result.minimumViableBudget ? `below the ₹${result.minimumViableBudget}L minimum commissioning threshold needed to build a functional asset` : `well short of the ₹${result.requiredBudget}L village requirement`}, resolving only ${result.coveragePercent}% of the deficit and yielding a sub-viable SROI of ${result.sroiRatio}:1 (5-yr PV: ₹${result.pvBenefits}L). Approval is NOT recommended at this amount; increase funding by ₹${result.shortfallLakhs} Lakhs for full coverage (or at least ₹${result.minimumViableBudget}L for Phase-1 viability).`;
      } else if (result.sufficiencyStatus === 'partially_sufficient') {
        justificationHeader = `Proposed ₹${result.investment} Lakhs clears the ₹${result.minimumViableBudget}L minimum viable floor but is only partially sufficient (${result.coveragePercent}% of ${village.name}'s ₹${result.requiredBudget}L requirement).`;
        recommendationBody = `This tranche can commission a partial ${result.sector} intervention delivering ${result.sroiRatio}:1 SROI (₹${result.pvBenefits}L in 5-year present social value) for ${village.population.toLocaleString()} residents. However, a funding shortfall of ₹${result.shortfallLakhs} Lakhs remains; plan a supplementary allocation to achieve complete village coverage.`;
      } else if (result.sufficiencyStatus === 'over_allocated') {
        justificationHeader = `Proposed ₹${result.investment} Lakhs exceeds ${village.name}'s estimated ${result.sector} deficit requirement (₹${result.requiredBudget} Lakhs) by ₹${result.surplusLakhs} Lakhs.`;
        recommendationBody = `Once the village's 100% baseline gap is satisfied at ~₹${result.requiredBudget}L, surplus capital experiences steep diminishing returns, compressing SROI to ${result.sroiRatio}:1. Cap ${result.sector} funding at ₹${result.requiredBudget} Lakhs and redirect the ₹${result.surplusLakhs}L surplus toward ${highestSector.sectorName !== result.sector ? highestSector.sectorName : village.primaryDeprivationSector} for higher marginal public value.`;
      } else {
        justificationHeader = isPrimaryDeprivation
          ? `Intervention is budget-sufficient (${result.coveragePercent}% gap coverage) and directly targets ${village.name}'s primary deprivation gap (${village.primaryDeprivationSector}).`
          : `Intervention is budget-sufficient for ${result.sector} (${result.coveragePercent}% gap coverage), whereas the village's primary deficit is ${village.primaryDeprivationSector}.`;

        if (isHighestSelected) {
          recommendationBody = `Investing ₹${result.investment} Lakhs in ${result.sector} meets the village's ₹${result.requiredBudget}L requirement (${result.coveragePercent}% coverage) and yields the highest SROI among evaluated sectors at ${result.sroiRatio}:1 (₹${result.pvBenefits}L in 5-year present social value across ${village.population.toLocaleString()} citizens). Approving this allocation is recommended.`;
        } else {
          recommendationBody = `The proposed ${result.sector} allocation is sufficient (${result.coveragePercent}% coverage) with a viable SROI of ${result.sroiRatio}:1 (₹${result.pvBenefits}L 5-yr PV). Note that ${highestSector.sectorName} projects a higher return (${highestSector.sroi}:1) at this budget level if multi-sector re-prioritization is open.`;
        }
      }
    }

    return {
      priorityLevel,
      priorityBadgeColor,
      justificationHeader,
      recommendationBody
    };
  };

  const recommendation = generateRecommendationText();

  // Helper method to trigger safe download bypassing iframe and browser restrictions
  const triggerSafePDFDownload = (pdf: jsPDF, fileName: string) => {
    try {
      // 1. Direct jsPDF download
      pdf.save(fileName);
    } catch (saveError) {
      console.warn("Direct file save failed! Attempting Blob object URL download fallback...", saveError);
      try {
        // 2. Blob URL + anchor link click method (very useful for sandboxed iframes)
        const blob = pdf.output('blob');
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => window.URL.revokeObjectURL(url), 100);
      } catch (blobError) {
        console.error("Blob capture download failed! Attempting base64 window open fallback...", blobError);
        // 3. Last resort fallback — let user open in new window
        const base64pdf = pdf.output('datauristring');
        const newTab = window.open();
        if (newTab) {
          newTab.document.write(`<iframe src="${base64pdf}" style="width:100%; height:100%; border:none;"></iframe>`);
        } else {
          // If popup is blocked, raise specific error
          throw new Error("Unable to trigger automatic download or open a new window. Please try using the Browser Native Print feature!");
        }
      }
    }
  };

  // METHOD A: Instant Vector-Based PDF (Extremely light, highly compatible, selectable text, works 100% correctly everywhere)
  const handleDownloadVectorPDF = () => {
    try {
      setDownloadStatus('rendering');
      setStatusMessage('Assembling vector text grids and formulas...');

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // 1. Header Banner GOK
      doc.setFillColor(26, 58, 90); // Dark indigo branding color (#1a3a5a)
      doc.rect(10, 12, 190, 36, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('GOVERNMENT OF KARNATAKA — DECISION SUPPORT PORTAL', 15, 20);

      doc.setFontSize(18);
      doc.text('MS-DSP Impact Simulation Executive Report', 15, 30);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(219, 234, 254);
      doc.text('Socio-Economic ex-ante valuation model programmed under Karnataka MS-DSP pilot guidelines', 15, 38);

      // Report Header info box
      const reportID = `SIM-${village.id}-${result.sector.substring(0,3).toUpperCase()}`;
      const simDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

      // 2. Profile Details Panel
      doc.setFillColor(248, 250, 252);
      doc.rect(10, 54, 190, 32, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(10, 54, 190, 32, 'S');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text('I. INTERACTIVE SIMULATION PROFILE & DEMOGRAPHICS', 14, 50);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Village Name:', 15, 61);
      doc.text('District Name:', 15, 68);
      doc.text('Gram Panchayat:', 15, 75);
      doc.text('Report ID Code:', 15, 82);

      doc.text('Intervention Sector:', 110, 61);
      doc.text('Proposed Budget:', 110, 68);
      doc.text('SROI Return Ratio:', 110, 75);
      doc.text('Simulated Timestamp:', 110, 82);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(village.name, 42, 61);
      doc.text(`${village.district} District`, 42, 68);
      doc.text(village.panchayat, 42, 75);
      doc.setFont('courier', 'bold');
      doc.text(reportID, 42, 82);

      doc.setFont('helvetica', 'bold');
      doc.text(result.sector, 142, 61);
      doc.text(`INR ${result.investment} Lakhs`, 142, 68);
      if (result.isBudgetSufficient) {
        doc.setTextColor(16, 185, 129);
      } else if (result.sufficiencyStatus === 'insufficient') {
        doc.setTextColor(220, 38, 38);
      } else {
        doc.setTextColor(217, 119, 6);
      }
      doc.text(`${result.sroiRatio} : 1 (${sufficiencyMeta.label})`, 142, 75);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(simDate, 142, 82);

      // Key metrics stats row
      doc.setFillColor(241, 245, 249);
      doc.rect(10, 93, 190, 14, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(`Need: INR ${result.requiredBudget}L (Min: ${result.minimumViableBudget}L)`, 15, 101);
      doc.text(`Coverage: ${result.coveragePercent}% | ${result.shortfallLakhs > 0 ? `Shortfall: INR ${result.shortfallLakhs}L` : `Surplus: INR ${result.surplusLakhs}L`}`, 85, 101);
      doc.text(`5-Yr PV: INR ${result.pvBenefits}L`, 160, 101);

      // 3. Before vs After Table
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text('II. BEFORE VS AFTER COMPARATIVE IMPACT METRICS', 14, 114);

      doc.setFillColor(30, 41, 59);
      doc.rect(10, 118, 190, 8, 'F');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('Socio-Economic Development Indicator', 14, 123);
      doc.text('Before (Baseline)', 100, 123);
      doc.text('After (Simulated)', 140, 123);
      doc.text('Impact Delta', 175, 123);

      let rowY = 132;
      result.metrics.forEach((m) => {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        doc.text(m.label, 14, rowY);
        
        doc.setFont('courier', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`${m.before} ${m.unit}`, 100, rowY);
        
        doc.setFont('courier', 'bold');
        doc.setTextColor(m.after === m.before ? 100 : 5, m.after === m.before ? 116 : 150, m.after === m.before ? 139 : 105);
        doc.text(`${m.after} ${m.unit}`, 140, rowY);
        
        const delta = m.after - m.before;
        const deltaPct =
          delta === 0
            ? 'No Impact'
            : m.before !== 0
            ? `${delta > 0 ? '+' : ''}${((delta / m.before) * 100).toFixed(0)}%`
            : 'Improved';
        doc.setFont('helvetica', 'bold');
        doc.text(deltaPct, 175, rowY);

        doc.setDrawColor(241, 245, 249);
        doc.line(10, rowY + 3, 200, rowY + 3);
        rowY += 10;
      });

      // 4. Recommendation Block
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text('III. POLICY COUNCIL RECOMMENDATION', 14, rowY + 5);

      doc.setFillColor(240, 253, 250); // soft teal
      doc.rect(10, rowY + 9, 190, 34, 'F');
      doc.setDrawColor(153, 246, 228);
      doc.rect(10, rowY + 9, 190, 34, 'S');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(13, 148, 136);
      doc.text(`STRATEGIC FEASIBILITY PRIORITY: ${recommendation.priorityLevel.toUpperCase()}`, 15, rowY + 15);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      
      const wrappedRecBody = doc.splitTextToSize(recommendation.recommendationBody, 180);
      doc.text(wrappedRecBody, 15, rowY + 21);

      // Signatures
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text('* Generated fully via the MS-DSP Digital Council framework. Under Indian e-Government rules, no manual signature is required.', 10, rowY + 50);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(26, 58, 90);
      doc.text('MS-DSP Analytical Intelligence Unit, Gov of Karnataka', 120, rowY + 50);

      triggerSafePDFDownload(doc, `MS-DSP_SROI_Executive_Report_${village.name}_Vector.pdf`);
      setDownloadStatus('success');
      setStatusMessage('Vector report downloaded successfully!');
    } catch (err: any) {
      console.error(err);
      setDownloadStatus('error');
      setErrorMessage(err.message || 'Vector rendering pipeline failed.');
    }
  };

  // METHOD B: High-Fidelity Capture PDF (Uses html2canvas, with complete loading updates & fallback triggers)
  const handleDownloadPDF = async () => {
    if (!dashboardRef.current) return;
    
    try {
      setDownloadStatus('rendering');
      setStatusMessage('Initializing dashboard digital capture layout...');
      
      // Let standard UI update before grabbing
      await new Promise(resolve => setTimeout(resolve, 300));
      setStatusMessage('Capturing high-resolution charts and layout layers...');

      // Capture element canvas
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      setStatusMessage('Formatting compiled pixels into A4 document coordinates...');
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const margin = 5;
      const contentWidth = pdfWidth - (margin * 2);
      const contentHeight = (canvas.height * contentWidth) / canvas.width;
      
      if (contentHeight > pdfHeight - (margin * 2)) {
        // Multi-page automatic layout splitter
        const pageHeightCanvas = (canvas.width * (pdfHeight - (margin * 2))) / contentWidth;
        let heightLeft = canvas.height;
        let pageNum = 1;
        
        while (heightLeft > 0) {
          setStatusMessage(`Packaging simulated report page ${pageNum}...`);
          const sourceY = (pageNum - 1) * pageHeightCanvas;
          const sHeight = Math.min(pageHeightCanvas, heightLeft);
          
          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = canvas.width;
          pageCanvas.height = sHeight;
          
          const ctx = pageCanvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(canvas, 0, sourceY, canvas.width, sHeight, 0, 0, canvas.width, sHeight);
          }
          
          const pageImgData = pageCanvas.toDataURL('image/png');
          if (pageNum > 1) {
            pdf.addPage();
          }
          pdf.addImage(pageImgData, 'PNG', margin, margin, contentWidth, (sHeight * contentWidth) / canvas.width);
          
          heightLeft -= sHeight;
          pageNum++;
        }
      } else {
        pdf.addImage(imgData, 'PNG', margin, margin, contentWidth, contentHeight);
      }
      
      setStatusMessage('Saving document to browser directory...');
      triggerSafePDFDownload(pdf, `MS-DSP_SROI_Executive_Report_${village.name}_FullLayout.pdf`);
      setDownloadStatus('success');
      setStatusMessage('Fidelity capture report downloaded successfully!');
    } catch (err: any) {
      console.warn('Fidelity capture PDF failed! SROI engine automatically using pure Vector-PDF fallback...', err);
      // Automatic fallback so user ALWAYS gets their document!
      setDownloadStatus('rendering');
      setStatusMessage('Image capture failed. Automatically building direct Vector PDF document...');
      setTimeout(() => {
        handleDownloadVectorPDF();
      }, 500);
    }
  };

  // METHOD C: Browser native printing setup
  const handleTriggerBrowserPrint = () => {
    window.print();
  };


  return (
    <div id="results" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Simulation results container for display and export */}
      <div id="sim-results" ref={dashboardRef} className="bg-white border rounded-xl shadow-md p-6 md:p-8 space-y-8 print:p-4">
        
        {/* Report Header & GOK Branding */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-6 border-slate-200">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg">
              <Landmark className="w-10 h-10 text-amber-700 hidden sm:block" />
            </div>
            <div>
              <div className="text-[10px] tracking-widest font-black text-rose-800 uppercase">
                {t.resultsReportHeader}
              </div>
              <h2 className="text-[#1a3a5a] text-2xl font-black tracking-tight mt-0.5">
                {t.resultsReportTitle}
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                {t.resultsReportSubtitle}
              </p>
            </div>
          </div>
          
          <div className="text-left md:text-right text-xs mt-3 md:mt-0 bg-slate-50 border border-slate-100 p-2.5 rounded-lg shrink-0">
            <p className="font-mono text-gray-700"><strong>{t.resultsReportCode}:</strong> SIM-{village.id}-{result.sector.substring(0,3).toUpperCase()}</p>
            <p className="text-gray-500 mt-0.5"><strong>{t.resultsDateSimulated}:</strong> {new Date().toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>

        {/* Demographics Profile Metadata Panel */}
        <div className="bg-[#f8fafc] border border-slate-200 rounded-lg p-5">
          <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-500 mb-3">
            {t.resultsSection1}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-2 text-xs">
            <div>
              <span className="text-gray-400 block mb-0.5">{t.resultsVillageName}</span>
              <strong className="text-slate-800 text-sm font-bold block">{village.name}</strong>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">{t.resultsDistrict}</span>
              <strong className="text-slate-800 text-sm font-bold block">{village.district} {language === 'kn' ? 'ಜಿಲ್ಲೆ' : 'District'}</strong>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">{t.resultsGramPanchayat}</span>
              <strong className="text-slate-800 text-sm font-bold block">{village.panchayat}</strong>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">{t.resultsPrimaryGap}</span>
              <strong className="text-amber-800 text-xs font-black block bg-amber-50 px-2 py-0.5 rounded border border-amber-100 w-fit mt-0.5">
                {village.primaryDeprivationSector}
              </strong>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">{t.resultsInterventionSector}</span>
              <strong className="text-blue-800 text-xs font-black block bg-blue-50 px-2 py-0.5 rounded border border-blue-100 w-fit mt-0.5">
                {result.sector}
              </strong>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">{t.resultsProposedFunding}</span>
              <strong className="text-emerald-800 text-xs font-black block bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 w-fit mt-0.5">
                ₹{result.investment} {language === 'kn' ? 'ಲಕ್ಷ' : 'Lakhs'}
              </strong>
            </div>
          </div>
        </div>

        {/* High Level Impact Summary Cards */}
        <div className="space-y-4">
          <h4 className="text-xs uppercase tracking-wider font-extrabold text-slate-500">
            {t.resultsSection2}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              icon={<Wallet className="w-5 h-5 text-blue-600" />}
              label={t.resultsBudgetRequested}
              value={`₹${result.investment} L`}
              subValue={`${t.resultsRequiredBudget}: ₹${result.requiredBudget} L`}
            />
            <StatCard 
              icon={<TrendingUp className={`w-5 h-5 ${result.sroiRatio >= 2.0 ? 'text-emerald-600' : result.sroiRatio >= 1.2 ? 'text-amber-600' : 'text-rose-600'}`} />}
              label={t.sroiRatioLabel}
              value={`${result.sroiRatio} : 1`}
              subValue={`${t.resultsPvBenefitsLabel}: ₹${result.pvBenefits} L`}
              tone={result.sroiRatio >= 2.0 ? 'emerald' : result.sroiRatio >= 1.2 ? 'amber' : 'rose'}
            />
            <StatCard 
              icon={<Users className="w-5 h-5 text-purple-600" />}
              label={t.resultsBeneficiaryPop}
              value={village.population.toLocaleString()}
              subValue={t.resultsBeneficiaryDesc}
            />
            <StatCard 
              icon={sufficiencyMeta.icon}
              label={t.resultsEfficiencyTier}
              value={sufficiencyMeta.label}
              subValue={`${result.coveragePercent}% ${t.resultsGapCoverage.toLowerCase()}`}
              tone={sufficiencyMeta.tone}
            />
          </div>

          {/* Budget Sufficiency & Gap Assessment Breakdown */}
          <div className={`border rounded-xl p-4 md:p-5 ${sufficiencyMeta.panelClass}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200/70">
              <div className="flex items-center gap-2.5">
                {sufficiencyMeta.icon}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    {t.resultsSufficiencyPanelTitle}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {recommendation.justificationHeader}
                  </p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded text-xs font-bold border whitespace-nowrap shrink-0 ${sufficiencyMeta.badgeClass}`}>
                {sufficiencyMeta.label}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 text-xs">
              <div>
                <span className="text-slate-500 block">{t.resultsRequiredBudget}</span>
                <strong className="text-sm font-bold font-mono tabular-nums text-slate-900">
                  ₹{result.requiredBudget} {language === 'kn' ? 'ಲಕ್ಷ' : 'Lakhs'}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block">{t.resultsMinViableBudget}</span>
                <strong className="text-sm font-bold font-mono tabular-nums text-slate-900">
                  ₹{result.minimumViableBudget} {language === 'kn' ? 'ಲಕ್ಷ' : 'Lakhs'}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block">{t.resultsGapCoverage}</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <strong className={`text-sm font-bold font-mono tabular-nums ${sufficiencyMeta.textClass}`}>
                    {result.coveragePercent}%
                  </strong>
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${sufficiencyMeta.barColor}`}
                      style={{ width: `${Math.min(100, result.coveragePercent)}%` }}
                    />
                  </div>
                </div>
              </div>
              <div>
                <span className="text-slate-500 block">
                  {result.shortfallLakhs > 0 ? t.resultsBudgetShortfall : t.resultsBudgetSurplus}
                </span>
                <strong
                  className={`text-sm font-bold font-mono tabular-nums ${
                    result.shortfallLakhs > 0
                      ? 'text-rose-700'
                      : result.surplusLakhs > result.requiredBudget * 0.5
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                >
                  ₹{result.shortfallLakhs > 0 ? result.shortfallLakhs : result.surplusLakhs}{' '}
                  {language === 'kn' ? 'ಲಕ್ಷ' : 'Lakhs'}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* main Side-By-Side: Before/After comparative Metrics Table & Before/After Recharts Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Detailed Baseline vs Simulation Comparison Table */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <span className="w-2.5 h-4 bg-amber-700 inline-block rounded-sm"></span>
              <h3 className="font-extrabold text-sm uppercase text-slate-700 tracking-wider">
                {t.resultsSection3}
              </h3>
            </div>
            
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                    <th className="text-left py-2.5 px-3">{t.resultsIndicatorHeader}</th>
                    <th className="text-right py-2.5 px-3">{t.resultsBeforeHeader}</th>
                    <th className="text-right py-2.5 px-3">{t.resultsAfterHeader}</th>
                    <th className="text-center py-2.5 px-3">{t.resultsStatusHeader}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.metrics.map((m, i) => {
                    const diff = m.after - m.before;
                    const noChange = Math.abs(diff) < 0.001;
                    const pctDiff = m.before !== 0 && !noChange ? ((diff / m.before) * 100).toFixed(0) : '';
                    const formattedDelta = noChange
                      ? t.resultsStatusNoImpact
                      : pctDiff
                      ? `${diff > 0 ? '+' : ''}${pctDiff}%`
                      : t.resultsStatusImproved;

                    return (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3 font-semibold text-slate-700">{m.label}</td>
                        <td className="py-3 px-3 text-right text-slate-500 font-mono tabular-nums">
                          {m.before.toLocaleString()} <span className="text-[10px] text-gray-400">{m.unit}</span>
                        </td>
                        <td className={`py-3 px-3 text-right font-black font-mono tabular-nums ${noChange ? 'text-slate-500' : 'text-emerald-700'}`}>
                          {m.after.toLocaleString()} <span className={`text-[10px] ${noChange ? 'text-slate-400' : 'text-emerald-600'}`}>{m.unit}</span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border whitespace-nowrap ${
                              noChange
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-100'
                            }`}
                          >
                            {formattedDelta}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className={`p-3 border rounded-lg text-xs leading-relaxed ${
              result.sufficiencyStatus === 'insufficient'
                ? 'bg-rose-50/50 border-rose-200 text-rose-900'
                : 'bg-amber-50/50 border-amber-100 text-amber-900'
            }`}>
              <p className={`font-extrabold flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wider ${
                result.sufficiencyStatus === 'insufficient' ? 'text-rose-800' : 'text-amber-800'
              }`}>
                {t.resultsPolicyContext}:
              </p>
              {language === 'kn' ? (
                result.sufficiencyStatus === 'insufficient' ? (
                  <span><strong>₹{result.investment} ಲಕ್ಷ</strong> ಬಜೆಟ್ <strong>{result.sector}</strong> ಯೋಜನೆಯ ಕನಿಷ್ಠ ಕಾರ್ಯಸಾಧ್ಯ ಮಿತಿಗಿಂತ (<strong>₹{result.minimumViableBudget} ಲಕ್ಷ</strong>) ಕಡಿಮೆಯಿರುವುದರಿಂದ ಗ್ರಾಮದ ಕೊರತೆಯನ್ನು ಪರಿಹರಿಸಲು ಸಾಕಾಗುವುದಿಲ್ಲ (SROI: <strong>{result.sroiRatio}:1</strong>).</span>
                ) : (
                  <span>ಗ್ರಾಮ ಪಂಚಾಯತಿಯ ತಳಮಟ್ಟದ ಸ್ಥಿತಿಯ ಆಧಾರದ ಮೇಲೆ, <strong>{result.sector}</strong> ವಲಯದಲ್ಲಿ ಹೂಡಿಕೆ ಮಾಡುವುದರಿಂದ <strong>{result.coveragePercent}%</strong> ಕೊರತೆಯನ್ನು ಪರಿಹರಿಸಿ <strong>{result.sroiRatio}:1</strong> ರ ಪ್ರಮಾಣೀಕೃತ SROI ಲಭ್ಯವಾಗುತ್ತದೆ.</span>
                )
              ) : (
                result.sufficiencyStatus === 'insufficient' ? (
                  <span>At <strong>₹{result.investment} Lakhs</strong>, funding is below the operational threshold (<strong>₹{result.minimumViableBudget}L</strong> minimum viable; <strong>₹{result.requiredBudget}L</strong> full need) for <strong>{result.sector}</strong>, preventing viable commissioning and yielding only <strong>{result.sroiRatio}:1</strong> SROI.</span>
                ) : (
                  <span>Based on GP baseline indicators, allocating <strong>₹{result.investment}L</strong> to <strong>{result.sector}</strong> addresses <strong>{result.coveragePercent}%</strong> of the local deficit, delivering a 5-year present social value of <strong>₹{result.pvBenefits}L</strong> (SROI <strong>{result.sroiRatio}:1</strong>).</span>
                )
              )}
            </div>
          </div>

          {/* Dynamic Recharts Bar Chart (Visualizing Before vs After) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <span className="w-2.5 h-4 bg-sky-800 inline-block rounded-sm"></span>
              <h3 className="font-extrabold text-sm uppercase text-slate-700 tracking-wider">
                {t.resultsSection4}
              </h3>
            </div>

            <div className="h-[270px] w-full border border-slate-200 rounded-lg p-3 bg-slate-50/50">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 15, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" fontSize={9} tickLine={false} tick={{ fill: '#334155', fontWeight: 'bold' }} />
                  <YAxis fontSize={9} tickLine={false} tick={{ fill: '#64748b' }} />
                  <Tooltip 
                    contentStyle={{ fontSize: '11px', borderRadius: '6px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} 
                    formatter={(value: any, name: any, props: any) => [`${value} ${props.payload.unit}`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                  <Bar dataKey="Baseline" fill="#94a3b8" radius={[3, 3, 0, 0]} barSize={24} name={language === 'kn' ? 'ಮೂಲಸ್ಥಿತಿ' : 'Baseline'} />
                  <Bar dataKey="Simulation" fill="#0284c7" radius={[3, 3, 0, 0]} barSize={24} name={language === 'kn' ? 'ಸಿಮ್ಯುಲೇಶನ್' : 'Simulation'} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-center text-slate-400 italic">
              {language === 'kn' ? 'ಪ್ರಮಾಣಿತ ವ್ಯತ್ಯಾಸ ಮೌಲ್ಯಗಳನ್ನು ತೋರಿಸುವ ವಿಶ್ಲೇಷಣಾ ಚಾರ್ಟ್.' : 'Dynamic ex-post modeling chart showing standardized delta values.'}
            </p>
          </div>

        </div>

        {/* Multi-Sector SROI Comparison Chart Block */}
        <div className="border-t border-slate-200 pt-6 space-y-4">
          <div className="flex items-center gap-2 border-b pb-2">
            <span className="w-2.5 h-4 bg-emerald-800 inline-block rounded-sm"></span>
            <h3 className="font-extrabold text-sm uppercase text-slate-700 tracking-wider">
              {t.resultsSection5}
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Recharts SROI Comparison Chart */}
            <div className="lg:col-span-7 h-[260px] w-full border border-slate-200 rounded-lg p-3 bg-slate-50/50">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} layout="vertical" margin={{ top: 10, right: 30, left: 35, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" fontSize={9} tickLine={false} tick={{ fill: '#64748b' }} domain={[0, 'dataMax + 0.5']} />
                  <YAxis dataKey="sectorName" type="category" fontSize={9} width={90} tickLine={false} tick={{ fill: '#334155', fontWeight: 'bold' }} />
                  <Tooltip 
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                    formatter={(value: any) => [`${value}x Return`, 'SROI Ratio']}
                  />
                  <Bar dataKey="sroi" radius={[0, 4, 4, 0]} barSize={16}>
                    {comparisonData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.sectorName === result.sector ? '#0284c7' : '#cbd5e1'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* SROI Explanation Legend & Efficiency Rank */}
            <div className="lg:col-span-5 space-y-3.5">
              <h5 className="text-xs uppercase font-extrabold tracking-wide text-slate-500">
                {t.resultsComparativeAlloc}
              </h5>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5 bg-sky-50 border border-sky-100 p-2.5 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-[#0284c7] shrink-0 mt-1.5"></div>
                  <p className="text-sky-900 leading-snug">
                    <strong>{t.resultsCurrentChoice}:</strong> {result.sector} — {language === 'kn' ? `ಅಂದಾಜು ಪ್ರತಿಫಲ ಅನುಪಾತ ${result.sroiRatio}:1 ಆಗಿದೆ.` : `has a simulated return multiplier of ${result.sroiRatio}:1.`}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 bg-slate-50 border border-slate-200/60 p-2.5 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-slate-400 shrink-0 mt-1.5"></div>
                  <p className="text-slate-600 leading-snug">
                    <strong>{t.resultsOtherAlternatives}:</strong> {language === 'kn' ? 'ಸಮಾನ ಬಜೆಟ್‌ನಲ್ಲಿ ಇತರ ವಲಯಗಳ ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸುವುದು ಹೆಚ್ಚಿನ ಆದ್ಯತೆಯ ಕ್ಷೇತ್ರಗಳಿಗೆ ನಿಧಿ ನೀಡಲು ನೆರವಾಗುತ್ತದೆ.' : 'Simulating alternative projects at matching budget values helps prioritize funds towards high SROI categories.'}
                  </p>
                </div>
                
                <div className="text-[11px] font-semibold text-slate-500">
                  ⚠️ {t.resultsMaxSroiSector}: <span className="font-black text-rose-800 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100">{highestSector.sectorName} ({highestSector.sroi}:1)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Executive Recommendation Section */}
        <div className="border-t border-slate-200 pt-6 space-y-4">
          <div className="flex items-center gap-2 border-b pb-2">
            <span className={`w-2.5 h-4 inline-block rounded-sm ${
              result.sufficiencyStatus === 'insufficient'
                ? 'bg-rose-700'
                : result.sufficiencyStatus === 'partially_sufficient' || result.sufficiencyStatus === 'over_allocated'
                ? 'bg-amber-600'
                : 'bg-teal-800'
            }`}></span>
            <h3 className="font-extrabold text-sm uppercase text-slate-700 tracking-wider">
              {t.resultsSection6}
            </h3>
          </div>

          <div className={`border rounded-xl p-5 space-y-4 shadow-sm ${
            result.sufficiencyStatus === 'insufficient'
              ? 'border-rose-200 bg-rose-50/40'
              : result.sufficiencyStatus === 'partially_sufficient' || result.sufficiencyStatus === 'over_allocated'
              ? 'border-amber-200 bg-amber-50/40'
              : 'border-emerald-200 bg-[#f6fdf9]'
          }`}>
            <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b pb-3 ${
              result.sufficiencyStatus === 'insufficient'
                ? 'border-rose-100'
                : result.sufficiencyStatus === 'partially_sufficient' || result.sufficiencyStatus === 'over_allocated'
                ? 'border-amber-100'
                : 'border-emerald-100'
            }`}>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs uppercase font-extrabold tracking-wider ${
                  result.sufficiencyStatus === 'insufficient'
                    ? 'text-rose-800'
                    : result.sufficiencyStatus === 'partially_sufficient' || result.sufficiencyStatus === 'over_allocated'
                    ? 'text-amber-800'
                    : 'text-emerald-800'
                }`}>{t.resultsPriorityAssessment}:</span>
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${recommendation.priorityBadgeColor}`}>
                  {recommendation.priorityLevel}
                </span>
              </div>
              <span className={`text-[10px] italic font-medium ${
                result.sufficiencyStatus === 'insufficient'
                  ? 'text-rose-700'
                  : result.sufficiencyStatus === 'partially_sufficient' || result.sufficiencyStatus === 'over_allocated'
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}>
                {result.isBudgetSufficient
                  ? t.resultsApprovedMandate
                  : language === 'kn'
                  ? 'ಹೆಚ್ಚುವರಿ ಅನುದಾನ / ಪರಿಷ್ಕರಣೆ ಅಗತ್ಯವಿದೆ'
                  : 'Requires Budget Revision Before Approval'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              <p className="font-extrabold text-sm text-[#1a3a5a]">
                {recommendation.justificationHeader}
              </p>
              <p className="text-[#334155] bg-white border border-slate-200/70 p-3.5 rounded-lg font-medium">
                {recommendation.recommendationBody}
              </p>
            </div>

            <div className="text-[10px] text-gray-400 mt-2 italic flex justify-between">
              <span>* {language === 'kn' ? 'ಈ ವರದಿಯು ತಳಮಟ್ಟದ ಸಾಮಾಜಿಕ-ಆರ್ಥಿಕ ಕಾರ್ಯಸಾಧ್ಯತೆಯನ್ನು ಮೌಲ್ಯೀಕರಿಸುತ್ತದೆ.' : 'This report validates ex-ante micro-level socio-economic feasibility.'}</span>
              <span className="font-semibold text-[#1a3a5a]">{language === 'kn' ? 'MS-DSP ವಿಶ್ಲೇಷಣಾ ಗುಪ್ತಚರ ಘಟಕ' : 'MS-DSP Analytical Intelligence Unit'}</span>
            </div>
          </div>
        </div>

        {/* Report Footer */}
        <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-[9px] text-slate-400 font-medium">
          <p>© 2026 {t.govOfKarnataka} — {t.msDspTitle}</p>
          <p>Document ref: GOK-MSDSP-2026-B{result.investment}-V{village.id}</p>
        </div>
      </div>

      {/* Print stylesheet to allow pure print layouts */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          #sim-results, #sim-results * {
            visibility: visible !important;
          }
          #sim-results {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-size: 11px !important;
          }
          /* Remove header/footer noise from browser print */
          @page {
            margin: 8mm 12mm 8mm 12mm;
            size: portrait;
          }
          .recharts-responsive-container {
            width: 100% !important;
            height: 250px !important;
          }
        }
      `}} />

      {/* GOK Executive Export Control Center Panel */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-200/60 pb-3">
          <div>
            <h4 className="text-[#1a3a5a] text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
              {t.resultsExportCenter}
            </h4>
            <p className="text-[10px] text-gray-500 font-medium">
              {t.resultsExportDesc}
            </p>
          </div>
          <span className="bg-blue-100 text-blue-800 text-[9px] font-black uppercase px-2 py-0.5 rounded border border-blue-200">
            {t.resultsSecurePortal}
          </span>
        </div>

        {/* Dynamic State Progress Indicators */}
        {downloadStatus !== 'idle' && (
          <div className={`p-3.5 rounded-lg border text-xs leading-relaxed animate-in fade-in slide-in-from-top-1 duration-300 ${
            downloadStatus === 'rendering' ? 'bg-blue-50/70 text-blue-800 border-blue-100 flex items-center gap-3 font-semibold' :
            downloadStatus === 'success' ? 'bg-emerald-50/70 text-emerald-800 border-emerald-100 flex items-center gap-3 font-bold' :
            'bg-rose-50 text-rose-800 border-rose-100 flex flex-col gap-1'
          }`}>
            {downloadStatus === 'rendering' && (
              <>
                <Loader2 className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
                <span>{statusMessage}</span>
              </>
            )}
            {downloadStatus === 'success' && (
              <>
                <Check className="w-4 h-4 text-emerald-600 bg-emerald-100 p-0.5 rounded-full shrink-0" />
                <span>{statusMessage}</span>
              </>
            )}
            {downloadStatus === 'error' && (
              <>
                <div className="flex items-center gap-2 font-bold mb-1">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{language === 'kn' ? 'ಡೌನ್‌ಲೋಡ್ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿ ಅಡಚಣೆ' : 'Download Intervention Interrupted'}</span>
                </div>
                <p className="text-[11px] leading-tight text-rose-700 font-medium">
                  {errorMessage || (language === 'kn' ? 'ಬ್ರೌಸರ್ ವಿಂಡೋ ನೇರ PDF ಡೌನ್‌ಲೋಡ್ ಅನ್ನು ನಿರ್ಬಂಧಿಸಿದೆ. ದಯವಿಟ್ಟು ಆಯ್ಕೆ B (ವೆಕ್ಟರ್) ಅಥವಾ ಪ್ರಿಂಟ್ ವರದಿ ಆಯ್ಕೆ ಬಳಸಿ.' : "The application browser window blocked direct PDF download generation. Please use Option B (Compact Vector) or click the Print Report tab below.")}
                </p>
                <div className="flex gap-2.5 mt-2">
                  <button onClick={() => setDownloadStatus('idle')} className="text-[10px] font-black underline hover:text-rose-900">
                    {language === 'kn' ? 'ದೋಷ ತೆರವುಗೊಳಿಸಿ' : 'Clear Error'}
                  </button>
                  <button onClick={handleDownloadVectorPDF} className="text-[10px] font-black text-rose-800 bg-rose-100 px-2 py-0.5 rounded hover:bg-rose-200">
                    {language === 'kn' ? 'ಆಯ್ಕೆ B ವೆಕ್ಟರ್ ಪ್ರಯತ್ನಿಸಿ' : 'Try Option B Vector Instead'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* OPTION 1: HIGH FIDELITY LAYOUT */}
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1">
                <span className="w-1.5 h-3 bg-blue-600 rounded-sm"></span>
                {t.resultsOptionA}
              </div>
              <p className="text-[10px] text-slate-500 leading-snug mt-1">
                {t.resultsOptionADesc}
              </p>
            </div>
            <button
              onClick={handleDownloadPDF}
              disabled={downloadStatus === 'rendering'}
              className="mt-3.5 w-full bg-blue-700 hover:bg-blue-800 text-white font-black text-[10px] px-3 py-2 rounded uppercase tracking-wide flex items-center justify-center gap-1.5 shadow-sm hover:shadow active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              {t.resultsOptionABtn}
            </button>
          </div>

          {/* OPTION 2: HIGH CORE COMPATIBILITY INTERACTIVE DIRECT VECTOR */}
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-extrabold text-[#115e59] flex items-center gap-1">
                <span className="w-1.5 h-3 bg-[#115e59] rounded-sm"></span>
                {t.resultsOptionB}
              </div>
              <p className="text-[10px] text-slate-500 leading-snug mt-1">
                {t.resultsOptionBDesc}
              </p>
            </div>
            <button
              onClick={handleDownloadVectorPDF}
              disabled={downloadStatus === 'rendering'}
              className="mt-3.5 w-full bg-teal-800 hover:bg-teal-900 text-white font-black text-[10px] px-3 py-2 rounded uppercase tracking-wide flex items-center justify-center gap-1.5 shadow-sm hover:shadow active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              <FileText className="w-3.5 h-3.5" />
              {t.resultsOptionBBtn}
            </button>
          </div>

          {/* OPTION 3: NATIVE SYSTEM OVERRIDE */}
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-extrabold text-[#744210] flex items-center gap-1">
                <span className="w-1.5 h-3 bg-[#744210] rounded-sm"></span>
                {t.resultsOptionC}
              </div>
              <p className="text-[10px] text-slate-500 leading-snug mt-1">
                {t.resultsOptionCDesc}
              </p>
            </div>
            <button
              onClick={handleTriggerBrowserPrint}
              disabled={downloadStatus === 'rendering'}
              className="mt-3.5 w-full bg-amber-700 hover:bg-amber-800 text-white font-black text-[10px] px-3 py-2 rounded uppercase tracking-wide flex items-center justify-center gap-1.5 shadow-sm hover:shadow active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.resultsOptionCBtn}
            </button>
          </div>
        </div>

        <div className="p-3 bg-amber-50 rounded-lg border border-amber-200/60 text-[10px] text-amber-850 flex items-start gap-2 leading-relaxed">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>{language === 'kn' ? 'ಐಫ್ರೇಮ್ ಡೌನ್‌ಲೋಡ್ ಕುರಿತು ಸೂಚನೆ:' : 'Note on IFrame downloads:'}</strong> {language === 'kn' ? 'AI Studio ಪರಿಸರವು ಆ್ಯಪ್‌ಗಳನ್ನು ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್ ಫ್ರೇಮ್‌ನಲ್ಲಿ ರನ್ ಮಾಡುತ್ತದೆ. ನೇರ PDF ಡೌನ್‌ಲೋಡ್ ಆಗದಿದ್ದರೆ, ಆಯ್ಕೆ B (ವೆಕ್ಟರ್ PDF) ಅಥವಾ ಆಯ್ಕೆ C (ಪ್ರಿಂಟ್/ಸೇವ್ PDF) ಕ್ಲಿಕ್ ಮಾಡಿ "Save as PDF" ಆಯ್ಕೆಮಾಡಿ!' : 'The AI Studio environment runs apps in a sandboxed frame which sometimes strips file downloads. If the Capture Standard PDF does nothing, use Option B (Instant Vector PDF) or click Option C (Print / Save PDF) and select the Save as PDF target in your browser panel to download instantly!'}
          </p>
        </div>
      </div>
    </div>
  );
}

type StatCardTone = 'neutral' | 'emerald' | 'sky' | 'amber' | 'rose';

function StatCard({
  icon,
  label,
  value,
  subValue,
  tone = 'neutral',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue: string;
  tone?: StatCardTone;
}) {
  const toneStyles: Record<StatCardTone, { container: string; iconBox: string; valueText: string }> = {
    neutral: {
      container: 'bg-white border-slate-200 hover:border-slate-300',
      iconBox: 'bg-slate-100 text-slate-700',
      valueText: 'text-slate-800',
    },
    emerald: {
      container: 'bg-emerald-50/40 border-emerald-200',
      iconBox: 'bg-emerald-100 text-emerald-800',
      valueText: 'text-emerald-800',
    },
    sky: {
      container: 'bg-sky-50/40 border-sky-200',
      iconBox: 'bg-sky-100 text-sky-800',
      valueText: 'text-sky-900',
    },
    amber: {
      container: 'bg-amber-50/40 border-amber-200',
      iconBox: 'bg-amber-100 text-amber-800',
      valueText: 'text-amber-800',
    },
    rose: {
      container: 'bg-rose-50/40 border-rose-200',
      iconBox: 'bg-rose-100 text-rose-800',
      valueText: 'text-rose-700',
    },
  };

  const styles = toneStyles[tone];

  return (
    <div className={`p-4 border rounded-xl transition-colors shadow-sm ${styles.container}`}>
      <div className="flex items-center gap-2.5 mb-1.5 font-bold">
        <div className={`p-1.5 rounded-lg ${styles.iconBox}`}>
          {icon}
        </div>
        <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <div className={`text-xl font-black tracking-tight tabular-nums ${styles.valueText}`}>{value}</div>
      <div className="text-[10px] text-slate-500 mt-0.5 font-medium tabular-nums">{subValue}</div>
    </div>
  );
}

import type { Village } from '../data/villages.ts';

export type Sector = string;

export type SufficiencyStatus =
  | 'insufficient'
  | 'partially_sufficient'
  | 'sufficient'
  | 'highly_favorable'
  | 'outstanding'
  | 'over_allocated';

export interface SimulationResult {
  sector: Sector;
  investment: number;
  sroiRatio: number;
  pvBenefits: number;
  requiredBudget: number;
  minimumViableBudget: number;
  coveragePercent: number;
  shortfallLakhs: number;
  surplusLakhs: number;
  isBudgetSufficient: boolean;
  sufficiencyStatus: SufficiencyStatus;
  metrics: {
    label: string;
    before: number;
    after: number;
    unit: string;
  }[];
}

// 5-year social discount factor at 3.5% discount rate with Year-1 commissioning ramp
// Year 1: 0.50, Year 2: 0.90, Year 3-5: 1.00 => discounted sum ≈ 3.927
const DISCOUNTED_OPERATIONAL_FACTOR = 3.93;

interface SectorModelParams {
  requiredBudget: number;
  minimumViableBudget: number;
  peakSroiMultiplier: number;
  constructionLaborShare: number;
}

function getSectorModelParams(village: Village, sector: Sector): SectorModelParams {
  const isPrimaryDeprivation =
    sector.trim().toLowerCase() === village.primaryDeprivationSector.toLowerCase();
  const primaryBonus = isPrimaryDeprivation ? 0.45 : 0;

  switch (sector) {
    case 'Rural Roads': {
      // Target all-weather feeder & internal road network (~1 km per 380 residents)
      const targetRoadKm = Math.max(3.5, village.population / 380);
      const roadGapKm = Math.max(1.5, targetRoadKm - village.roadLengthKm);
      // Avg PMGSY/CC rural road cost ~ ₹12 Lakhs/km
      const requiredBudget = Math.max(18, Math.round(roadGapKm * 12));
      const minimumViableBudget = Math.max(12, Math.min(20, Math.round(requiredBudget * 0.25)));
      const gapIntensityBoost = Math.min(0.65, (roadGapKm / Math.max(1.5, village.roadLengthKm)) * 0.12);
      const popScaleBoost = Math.min(0.35, village.population / 18000);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.45 + gapIntensityBoost + popScaleBoost + primaryBonus,
        constructionLaborShare: 0.24,
      };
    }

    case 'Drinking Water': {
      // Jal Jeevan Mission norm: source + OHT/WTP (~₹1.8L per 1,000 L/day deficit) + FHTC piping
      const requiredBudget = Math.max(
        18,
        Math.round((village.waterDeficitLiters / 1000) * 1.8 + village.population * 0.008)
      );
      const minimumViableBudget = Math.max(10, Math.min(22, Math.round(requiredBudget * 0.24)));
      const perCapitaDeficit = village.waterDeficitLiters / Math.max(500, village.population);
      const stressBoost = Math.min(0.75, perCapitaDeficit * 0.09);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.75 + stressBoost + primaryBonus,
        constructionLaborShare: 0.2,
      };
    }

    case 'Micro-Irrigation': {
      // Community headworks/filtration (₹12L) + drip/sprinkler distribution (~₹0.35L/acre)
      const requiredBudget = Math.max(24, Math.round(12 + village.irrigatedLandAcres * 0.35));
      const minimumViableBudget = Math.max(8, Math.min(18, Math.round(requiredBudget * 0.2)));
      const agriScaleBoost = Math.min(0.75, village.irrigatedLandAcres / 800);
      const waterStressBoost = Math.min(0.35, village.waterDeficitLiters / 90000);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 3.15 + agriScaleBoost + waterStressBoost + primaryBonus,
        constructionLaborShare: 0.18,
      };
    }

    case 'Solar Microgrids': {
      // Microgrid inverter/battery bank (₹8L) + ~₹0.75L/unelectrified HH + community streetlights
      const requiredBudget = Math.max(
        18,
        Math.round(8 + village.unelectrifiedHH * 0.75 + village.population * 0.002)
      );
      const minimumViableBudget = Math.max(8, Math.min(16, Math.round(requiredBudget * 0.22)));
      const totalHH = Math.max(100, Math.round(village.population / 4.5));
      const unelectrifiedShare = village.unelectrifiedHH / totalHH;
      const energyPovertyBoost = Math.min(0.95, unelectrifiedShare * 9.0);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.15 + energyPovertyBoost + primaryBonus,
        constructionLaborShare: 0.14,
      };
    }

    case 'Cold Storage': {
      // Pre-cooling insulated chamber & solar-hybrid plant (₹22L base + produce-loss capacity)
      const perishableLoadIndex = village.irrigatedLandAcres * (village.perishableLossPercent / 100);
      const requiredBudget = Math.max(28, Math.round(22 + perishableLoadIndex * 0.45));
      const minimumViableBudget = Math.max(15, Math.min(25, Math.round(requiredBudget * 0.42)));
      const lossIntensityBoost = Math.min(1.25, (village.perishableLossPercent / 45) * 1.25);
      const agriVolumeBoost = Math.min(0.35, village.irrigatedLandAcres / 1000);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.2 + lossIntensityBoost + agriVolumeBoost + primaryBonus,
        constructionLaborShare: 0.15,
      };
    }

    case 'Health Centers': {
      const requiredBudget = Math.max(25, Math.round(15 + village.population * 0.009));
      const minimumViableBudget = Math.max(12, Math.min(20, Math.round(requiredBudget * 0.3)));
      const popNeedBoost = Math.min(0.5, village.population / 12000);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.6 + popNeedBoost + primaryBonus,
        constructionLaborShare: 0.16,
      };
    }

    case 'Primary Schools': {
      const requiredBudget = Math.max(20, Math.round(12 + village.population * 0.007));
      const minimumViableBudget = Math.max(10, Math.min(16, Math.round(requiredBudget * 0.28)));
      const popNeedBoost = Math.min(0.45, village.population / 13000);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.5 + popNeedBoost + primaryBonus,
        constructionLaborShare: 0.18,
      };
    }

    case 'Vocational Training': {
      const requiredBudget = Math.max(18, Math.round(10 + village.population * 0.006));
      const minimumViableBudget = Math.max(8, Math.min(15, Math.round(requiredBudget * 0.28)));
      const youthScaleBoost = Math.min(0.55, village.population / 11000);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.4 + youthScaleBoost + primaryBonus,
        constructionLaborShare: 0.15,
      };
    }

    default: {
      const requiredBudget = Math.max(20, Math.round(12 + village.population * 0.008));
      const minimumViableBudget = Math.max(8, Math.min(18, Math.round(requiredBudget * 0.28)));
      const popNeedBoost = Math.min(0.4, village.population / 15000);
      return {
        requiredBudget,
        minimumViableBudget,
        peakSroiMultiplier: 2.25 + popNeedBoost + primaryBonus,
        constructionLaborShare: 0.18,
      };
    }
  }
}

export function simulateSROI(village: Village, sector: Sector, rawInvestment: number): SimulationResult {
  const investment = Math.max(0.1, Number(rawInvestment) || 0.1);
  const {
    requiredBudget,
    minimumViableBudget,
    peakSroiMultiplier,
    constructionLaborShare,
  } = getSectorModelParams(village, sector);

  // Calculate commissioning efficiency, functional coverage (0..1), and 5-year PV benefits
  let commissioningFactor = 0;
  let coverageFactor = 0;
  let effectiveBenefitUnits = 0;

  if (investment < minimumViableBudget) {
    // Sub-threshold investments cannot commission complete infrastructure (stranded asset penalty)
    const thresholdRatio = investment / minimumViableBudget;
    commissioningFactor = Math.pow(thresholdRatio, 1.85);
    coverageFactor = Math.min(1, (investment / requiredBudget) * commissioningFactor);
    effectiveBenefitUnits = investment * commissioningFactor;
  } else if (investment <= requiredBudget) {
    // Viable scale up to full village deficit saturation; economies of scale improve near full completion
    const span = Math.max(1, requiredBudget - minimumViableBudget);
    const progress = (investment - minimumViableBudget) / span;
    commissioningFactor = 0.82 + 0.18 * Math.min(1, progress);
    coverageFactor = Math.min(1, investment / requiredBudget);
    effectiveBenefitUnits = investment * commissioningFactor;
  } else {
    // Over-allocation: physical gap is 100% saturated; surplus yields steep diminishing marginal return
    commissioningFactor = 1.0;
    coverageFactor = 1.0;
    const excess = investment - requiredBudget;
    const excessEffective =
      requiredBudget * 0.35 * (1 - Math.exp(-excess / Math.max(1, requiredBudget * 0.7)));
    effectiveBenefitUnits = requiredBudget + excessEffective;
  }

  // Convert effective operational units + direct construction employment into 5-year discounted PV (Lakhs)
  const annualOperationalValueFactor =
    (peakSroiMultiplier - constructionLaborShare) / DISCOUNTED_OPERATIONAL_FACTOR;
  const pvOperationalBenefits =
    effectiveBenefitUnits * annualOperationalValueFactor * DISCOUNTED_OPERATIONAL_FACTOR;
  const pvConstructionWages =
    Math.min(investment, requiredBudget * 1.15) * constructionLaborShare;
  const pvBenefits = Number((pvOperationalBenefits + pvConstructionWages).toFixed(2));

  const sroiRatio = Number((pvBenefits / investment).toFixed(2));
  const coveragePercent = Math.min(100, Math.round(coverageFactor * 100));
  const shortfallLakhs = Number(Math.max(0, requiredBudget - investment).toFixed(1));
  const surplusLakhs = Number(Math.max(0, investment - requiredBudget).toFixed(1));

  // Determine explicit budget sufficiency & viability classification
  let sufficiencyStatus: SufficiencyStatus;
  if (investment < minimumViableBudget || coveragePercent < 35) {
    sufficiencyStatus = 'insufficient';
  } else if (coveragePercent < 75) {
    sufficiencyStatus = 'partially_sufficient';
  } else if (investment > requiredBudget * 1.5 && sroiRatio < 1.75) {
    sufficiencyStatus = 'over_allocated';
  } else if (sroiRatio < 1.2) {
    sufficiencyStatus = 'insufficient';
  } else if (sroiRatio < 1.85) {
    sufficiencyStatus = 'partially_sufficient';
  } else if (sroiRatio >= 4.0) {
    sufficiencyStatus = 'outstanding';
  } else if (sroiRatio >= 3.0) {
    sufficiencyStatus = 'highly_favorable';
  } else {
    sufficiencyStatus = 'sufficient';
  }

  const isBudgetSufficient =
    sufficiencyStatus === 'sufficient' ||
    sufficiencyStatus === 'highly_favorable' ||
    sufficiencyStatus === 'outstanding';

  // Compute deterministic, gap-bounded sector metrics
  const metrics: { label: string; before: number; after: number; unit: string }[] = [];

  switch (sector) {
    case 'Rural Roads': {
      const employmentGenerated = Math.floor(Math.min(investment, requiredBudget * 1.2) * 180);
      const roadTimeSaved = Number((coverageFactor * 42).toFixed(1));
      const tradeImp = Number((coverageFactor * 55).toFixed(1));
      metrics.push({ label: 'Employment Generated', before: 0, after: employmentGenerated, unit: 'man-days' });
      metrics.push({ label: 'Travel Time Saved', before: 0, after: roadTimeSaved, unit: 'mins/day' });
      metrics.push({ label: 'Trade Improvement', before: 0, after: tradeImp, unit: '%' });
      break;
    }

    case 'Drinking Water': {
      const waterIncrease = Math.round(village.waterDeficitLiters * coverageFactor);
      const healthReduct = Number((coverageFactor * 78).toFixed(1));
      const waterTimeSaved = Number((coverageFactor * 110).toFixed(1));
      metrics.push({ label: 'Water Availability Increase', before: 0, after: waterIncrease, unit: 'L/day' });
      metrics.push({ label: 'Health Cost Reduction', before: 0, after: healthReduct, unit: '%' });
      metrics.push({ label: 'Time Saved Per Household', before: 0, after: waterTimeSaved, unit: 'mins/day' });
      break;
    }

    case 'Micro-Irrigation': {
      const incomeInc = Number((coverageFactor * 68).toFixed(1));
      const irrigAreaInc = Math.round(village.irrigatedLandAcres * coverageFactor);
      const waterEffGain = Number((coverageFactor * 48).toFixed(1));
      metrics.push({ label: 'Income Increase', before: 0, after: incomeInc, unit: '%' });
      metrics.push({ label: 'Irrigated Area Covered', before: 0, after: irrigAreaInc, unit: 'acres' });
      metrics.push({ label: 'Water Efficiency Gain', before: 0, after: waterEffGain, unit: '%' });
      break;
    }

    case 'Solar Microgrids': {
      const electrifiedHH = Math.min(
        village.unelectrifiedHH,
        Math.round(village.unelectrifiedHH * coverageFactor)
      );
      metrics.push({
        label: 'Unelectrified Households',
        before: village.unelectrifiedHH,
        after: Math.max(0, village.unelectrifiedHH - electrifiedHH),
        unit: 'HHs',
      });
      metrics.push({
        label: 'CO2 Offset (Estimated)',
        before: 0,
        after: electrifiedHH * 145,
        unit: 'kg/yr',
      });
      break;
    }

    case 'Cold Storage': {
      const afterLoss = Number(
        Math.max(2, village.perishableLossPercent * (1 - 0.82 * coverageFactor)).toFixed(1)
      );
      const marketLinkage = Number((10 + 70 * coverageFactor).toFixed(1));
      metrics.push({
        label: 'Perishable Crop Loss',
        before: village.perishableLossPercent,
        after: coverageFactor <= 0.01 ? village.perishableLossPercent : afterLoss,
        unit: '%',
      });
      metrics.push({
        label: 'Off-season Market Linkage',
        before: 10,
        after: marketLinkage,
        unit: '%',
      });
      break;
    }

    default: {
      const societalValueLift = Number((coverageFactor * 45).toFixed(1));
      const employmentDays = Math.floor(Math.min(investment, requiredBudget * 1.2) * 140);
      metrics.push({
        label: 'Societal Value Addition',
        before: 100,
        after: Number((100 + societalValueLift).toFixed(1)),
        unit: '%',
      });
      metrics.push({
        label: 'Employment Man-days Created',
        before: 0,
        after: employmentDays,
        unit: 'days',
      });
      break;
    }
  }

  return {
    sector,
    investment,
    sroiRatio,
    pvBenefits,
    requiredBudget,
    minimumViableBudget,
    coveragePercent,
    shortfallLakhs,
    surplusLakhs,
    isBudgetSufficient,
    sufficiencyStatus,
    metrics,
  };
}

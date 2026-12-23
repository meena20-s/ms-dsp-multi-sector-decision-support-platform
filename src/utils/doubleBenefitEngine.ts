/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Village } from '../data/villages.ts';
import { simulateSROI, type SimulationResult } from './sroiEngine.ts';

export type CorrectionMode = 'cap_and_prorate' | 'coefficient_matrix';

export interface BenefitVariableDef {
  id: string;
  name: string;
  unit: string;
  poolFormula: string;
  description: string;
  todoNote: string;
}

export interface SectorBenefitMapping {
  sector: string;
  variable: string;
  share: number;
  claimRuleRef: string;
}

export interface OverlapCoefficient {
  sectorA: string;
  sectorB: string;
  variable: string;
  coefficient: number; // 0..1 overlap fraction
}

export interface TaggedComponent {
  sector: string;
  variable: string;
  yearlyStream: number[]; // length T, index 0 = Year 1
}

export interface OverlapDetail {
  variable: string;
  variableName: string;
  unit: string;
  sectors: string[];
  poolPerYear: number;
  poolTotal: number;
  claimed: number; // PV total or undiscounted sum across T
  allowed: number;
  removed: number;
  claimedPv: number;
  allowedPv: number;
  removedPv: number;
  inflationPct: number;
  bySector: {
    sector: string;
    claimed: number;
    allowed: number;
    removed: number;
    scaleFactor: number;
  }[];
  yearlyClaimed: number[];
  yearlyAllowed: number[];
}

export interface BundleSectorRequest {
  name: string;
  investment: number;
}

export interface BundleSectorResult {
  sector: string;
  investment: number;
  naivePv: number;
  adjustedPv: number;
  naiveSroi: number;
  adjustedSroi: number;
  removedPv: number;
  singleSectorResult: SimulationResult;
}

export interface BundleSimulationResult {
  simId?: string;
  villageId: string;
  villageName: string;
  district: string;
  horizon: number;
  discountRate: number;
  mode: CorrectionMode;
  singleSectorExactMatch: boolean;
  perSector: BundleSectorResult[];
  bundle: {
    totalInvestment: number;
    naivePv: number;
    adjustedPv: number;
    naiveSroi: number;
    adjustedSroi: number;
    inflationPct: number;
    removedPv: number;
  };
  overlaps: OverlapDetail[];
  allVariables: {
    variable: string;
    variableName: string;
    unit: string;
    sectors: string[];
    isOverlapping: boolean;
    claimedTotal: number;
    allowedTotal: number;
    removedTotal: number;
    poolTotal: number;
  }[];
  yearlyTotals: {
    year: number;
    naive: number;
    adjusted: number;
    naiveDiscounted: number;
    adjustedDiscounted: number;
  }[];
  flags: string[];
  assumptionsNote: string;
  createdAt?: string;
}

/**
 * Config constants for Double-Benefit Detection.
 * TODO: replace with literature-based value and cite (e.g. NABARD / NITI Aayog / PMGSY evaluation studies).
 */
export const DOUBLE_BENEFIT_CONFIG = {
  defaultHorizon: 5,
  defaultDiscountRate: 0.035,
  defaultMode: 'cap_and_prorate' as CorrectionMode,
  // TODO: replace with literature-based value and cite
  maxAgriUpliftFraction: 0.35,
  // TODO: replace with literature-based value and cite (annual baseline agri income in Rs lakhs per irrigated acre)
  annualAgriIncomePerAcreLakhs: 0.32,
  // TODO: replace with literature-based value and cite (annual baseline agri income per capita fallback)
  annualAgriIncomePerCapitaLakhs: 0.012,
  // TODO: replace with literature-based value and cite (max fraction of perishable crop value recoverable/yr)
  maxPostHarvestLossRecoveryFraction: 0.82,
  // TODO: replace with literature-based value and cite (perishable crop value Rs lakhs per acre)
  perishableCropValuePerAcreLakhs: 0.42,
  // TODO: replace with literature-based value and cite (annual travel-time ceiling Rs lakhs per resident)
  maxTravelTimeValuePerCapitaLakhs: 0.0045,
  // TODO: replace with literature-based value and cite (annual health-cost ceiling Rs lakhs per household)
  maxHealthCostSavedPerHhLakhs: 0.022,
  // TODO: replace with literature-based value and cite (annual energy savings Rs lakhs per household)
  maxEnergyCostSavedPerHhLakhs: 0.018,
  // TODO: replace with literature-based value and cite (annual women time savings Rs lakhs per household)
  maxWomenTimeSavedPerHhLakhs: 0.02,
};

/**
 * Core benefit variable registry.
 * Every pool formula placeholder is explicitly marked with TODO.
 */
export const BENEFIT_VARIABLE_REGISTRY: BenefitVariableDef[] = [
  {
    id: 'agri_income_gain',
    name: 'Agricultural Income Gain',
    unit: 'Rs lakh/yr',
    poolFormula: 'agricultural_income * max_uplift_fraction',
    description:
      'Combined annual net farm income gain achievable by the village across market access, irrigation, and storage.',
    todoNote: 'TODO: replace with literature-based value and cite (NABARD / DES Karnataka farm income studies).',
  },
  {
    id: 'post_harvest_loss_reduction',
    name: 'Post-Harvest Loss Reduction',
    unit: 'Rs lakh/yr',
    poolFormula: 'perishable_crop_value * (perishable_loss_pct / 100) * max_recovery_fraction',
    description:
      'Avoided spoilage value of horticultural and perishable produce through cold-chain or faster road transport.',
    todoNote: 'TODO: replace with literature-based value and cite (CIPHET post-harvest loss survey).',
  },
  {
    id: 'travel_time_saved',
    name: 'Travel Time Saved',
    unit: 'Rs lakh/yr',
    poolFormula: 'population * max_travel_time_value_per_capita',
    description:
      'Monetized reduction in daily commuting and market-transit time for village residents.',
    todoNote: 'TODO: replace with literature-based value and cite (PMGSY / Asher & Novosad 2020).',
  },
  {
    id: 'health_cost_saved',
    name: 'Health Cost Saved',
    unit: 'Rs lakh/yr',
    poolFormula: 'households * max_health_cost_saved_per_hh',
    description:
      'Avoided household medical expenditure from safe drinking water and cleaner rural energy.',
    todoNote: 'TODO: replace with literature-based value and cite (NFHS-5 / Jal Jeevan Mission).',
  },
  {
    id: 'energy_cost_saved',
    name: 'Energy Cost Saved',
    unit: 'Rs lakh/yr',
    poolFormula: 'max(unelectrified_hh, households * 0.25) * max_energy_cost_saved_per_hh',
    description:
      'Savings on kerosene, diesel pumping, and grid outages replaced by decentralized solar microgrids.',
    todoNote: 'TODO: replace with literature-based value and cite (Saubhagya / MNRE assessments).',
  },
  {
    id: 'women_time_saved',
    name: 'Women Time Saved',
    unit: 'Rs lakh/yr',
    poolFormula: 'households * max_women_time_saved_per_hh',
    description:
      'Monetized time released from water collection and fuelwood gathering for productive or educational use.',
    todoNote: 'TODO: replace with literature-based value and cite (NSSO Time Use Survey).',
  },
];

/**
 * Sector -> Benefit Variable mapping across the 5 core sectors.
 * Notice how Rural Roads, Micro-Irrigation, and Cold Storage all claim `agri_income_gain`,
 * while Rural Roads + Cold Storage also share `post_harvest_loss_reduction`,
 * Drinking Water + Solar Microgrids share `health_cost_saved` and `women_time_saved`.
 */
export const SECTOR_BENEFIT_MAP: SectorBenefitMapping[] = [
  { sector: 'Rural Roads', variable: 'agri_income_gain', share: 0.40, claimRuleRef: 'roads_market_access_v1' },
  { sector: 'Rural Roads', variable: 'travel_time_saved', share: 0.35, claimRuleRef: 'roads_transit_time_v1' },
  { sector: 'Rural Roads', variable: 'post_harvest_loss_reduction', share: 0.25, claimRuleRef: 'roads_spoilage_cut_v1' },

  { sector: 'Drinking Water', variable: 'health_cost_saved', share: 0.55, claimRuleRef: 'water_disease_reduction_v1' },
  { sector: 'Drinking Water', variable: 'women_time_saved', share: 0.45, claimRuleRef: 'water_fetching_time_v1' },

  { sector: 'Micro-Irrigation', variable: 'agri_income_gain', share: 0.72, claimRuleRef: 'irrigation_yield_uplift_v1' },
  { sector: 'Micro-Irrigation', variable: 'women_time_saved', share: 0.28, claimRuleRef: 'irrigation_labor_saving_v1' },

  { sector: 'Solar Microgrids', variable: 'energy_cost_saved', share: 0.60, claimRuleRef: 'solar_fuel_offset_v1' },
  { sector: 'Solar Microgrids', variable: 'health_cost_saved', share: 0.22, claimRuleRef: 'solar_clean_air_v1' },
  { sector: 'Solar Microgrids', variable: 'women_time_saved', share: 0.18, claimRuleRef: 'solar_drudgery_cut_v1' },

  { sector: 'Cold Storage', variable: 'post_harvest_loss_reduction', share: 0.58, claimRuleRef: 'cold_spoilage_cut_v1' },
  { sector: 'Cold Storage', variable: 'agri_income_gain', share: 0.42, claimRuleRef: 'cold_price_realization_v1' },
];

/** Default pairwise overlap coefficients (empty by default per specification, Mode B falls back to 0.5 for overlapping pairs if empty). */
export const DEFAULT_OVERLAP_COEFFICIENTS: OverlapCoefficient[] = [];

export const CORE_FIVE_SECTORS = [
  'Rural Roads',
  'Drinking Water',
  'Micro-Irrigation',
  'Solar Microgrids',
  'Cold Storage',
] as const;

/**
 * Estimates baseline annual village agricultural income (Rs lakhs/yr) from village parameters.
 * TODO: replace with literature-based value and cite (actual Village_Data.agricultural_income column when available).
 */
export function estimateVillageAgriIncome(village: Village): number {
  const fromAcres = village.irrigatedLandAcres * DOUBLE_BENEFIT_CONFIG.annualAgriIncomePerAcreLakhs;
  const fromPop = village.population * DOUBLE_BENEFIT_CONFIG.annualAgriIncomePerCapitaLakhs;
  return Number(Math.max(15, fromAcres + fromPop * 0.35).toFixed(2));
}

/**
 * Computes annual ceiling pool (Rs lakhs/yr) for each benefit variable based on village parameters.
 * All pool formulas are placeholders marked TODO in BENEFIT_VARIABLE_REGISTRY.
 */
export function computeBenefitPools(village: Village): Record<string, number> {
  const households = Math.max(100, Math.round(village.population / 4.5));
  const agriIncome = estimateVillageAgriIncome(village);
  const perishableCropValue = Math.max(
    12,
    village.irrigatedLandAcres * DOUBLE_BENEFIT_CONFIG.perishableCropValuePerAcreLakhs
  );

  return {
    agri_income_gain: Number(
      (agriIncome * DOUBLE_BENEFIT_CONFIG.maxAgriUpliftFraction).toFixed(4)
    ),
    post_harvest_loss_reduction: Number(
      (
        perishableCropValue *
        (village.perishableLossPercent / 100) *
        DOUBLE_BENEFIT_CONFIG.maxPostHarvestLossRecoveryFraction
      ).toFixed(4)
    ),
    travel_time_saved: Number(
      (village.population * DOUBLE_BENEFIT_CONFIG.maxTravelTimeValuePerCapitaLakhs).toFixed(4)
    ),
    health_cost_saved: Number(
      (households * DOUBLE_BENEFIT_CONFIG.maxHealthCostSavedPerHhLakhs).toFixed(4)
    ),
    energy_cost_saved: Number(
      (
        Math.max(village.unelectrifiedHH, households * 0.25) *
        DOUBLE_BENEFIT_CONFIG.maxEnergyCostSavedPerHhLakhs
      ).toFixed(4)
    ),
    women_time_saved: Number(
      (households * DOUBLE_BENEFIT_CONFIG.maxWomenTimeSavedPerHhLakhs).toFixed(4)
    ),
  };
}

/** Discount factor helper: 1 / (1 + r)^t for t = 1..T */
export function getDiscountFactors(horizon: number, discountRate: number): number[] {
  const safeT = Math.max(1, Math.round(horizon));
  const safeR = Math.max(0, discountRate);
  return Array.from({ length: safeT }, (_, idx) => 1 / Math.pow(1 + safeR, idx + 1));
}

export function discountStream(yearlyStream: number[], discountRate: number): number {
  const factors = getDiscountFactors(yearlyStream.length, discountRate);
  return yearlyStream.reduce((sum, val, idx) => sum + val * factors[idx], 0);
}

/**
 * Commissioning ramp weights across horizon T (matches sroiEngine.ts Year 1: 0.50, Year 2: 0.90, Year 3+: 1.00).
 */
function getRampWeights(horizon: number): number[] {
  return Array.from({ length: Math.max(1, Math.round(horizon)) }, (_, idx) => {
    if (idx === 0) return 0.5;
    if (idx === 1) return 0.9;
    return 1.0;
  });
}

/**
 * Step 1: benefit_tagger
 * Wraps the existing single-sector simulateSROI() and splits its PV benefits into tagged yearly streams
 * `{ sector, variable, yearlyStream[1..T] }` whose discounted sum equals the exact single-sector PV.
 */
export function tagSectorBenefits(
  village: Village,
  sector: string,
  investment: number,
  horizon: number = DOUBLE_BENEFIT_CONFIG.defaultHorizon,
  discountRate: number = DOUBLE_BENEFIT_CONFIG.defaultDiscountRate
): { singleResult: SimulationResult; components: TaggedComponent[] } {
  const singleResult = simulateSROI(village, sector, investment);
  const safeT = Math.max(1, Math.round(horizon));
  const mappings = SECTOR_BENEFIT_MAP.filter(
    (m) => m.sector.toLowerCase() === sector.trim().toLowerCase()
  );

  // Fallback mapping if a custom sector name is passed
  const activeMappings: SectorBenefitMapping[] =
    mappings.length > 0
      ? mappings
      : [{ sector, variable: 'agri_income_gain', share: 1.0, claimRuleRef: 'default_fallback_v1' }];

  const totalShare = activeMappings.reduce((s, m) => s + m.share, 0) || 1;
  const ramps = getRampWeights(safeT);
  const factors = getDiscountFactors(safeT, discountRate);
  const discountedWeightSum = ramps.reduce((sum, w, idx) => sum + w * factors[idx], 0) || 1;

  // Normalize so that sum(PV(components)) === singleResult.pvBenefits exactly
  const annualBaseValue = singleResult.pvBenefits / discountedWeightSum;

  const components: TaggedComponent[] = activeMappings.map((m) => {
    const shareNorm = m.share / totalShare;
    const yearlyStream = ramps.map((w) => Number((annualBaseValue * shareNorm * w).toFixed(6)));
    return {
      sector,
      variable: m.variable,
      yearlyStream,
    };
  });

  return { singleResult, components };
}

/**
 * Step 2: overlap_detector
 * Groups tagged components by shared variable and flags every variable claimed by >= 2 distinct sectors.
 */
export function detectOverlaps(components: TaggedComponent[]): Record<string, string[]> {
  const byVar: Record<string, Set<string>> = {};
  for (const c of components) {
    if (!byVar[c.variable]) {
      byVar[c.variable] = new Set();
    }
    byVar[c.variable].add(c.sector);
  }

  const overlaps: Record<string, string[]> = {};
  for (const variable of Object.keys(byVar)) {
    const sectors = Array.from(byVar[variable]);
    if (sectors.length >= 2) {
      overlaps[variable] = sectors;
    }
  }
  return overlaps;
}

/**
 * Step 3: attribution_corrector
 * Reduces overlapping benefit claims so the total for each variable never exceeds the village pool.
 * Rules:
 * - Non-overlapping variables pass through untouched.
 * - Negative benefits are never capped.
 * - Zero pool or zero claims are handled safely without division errors.
 * Mode A ('cap_and_prorate'): allowed = min(sum_positive_claims, pool); adjusted = claim * allowed / sum_positive_claims.
 * Mode B ('coefficient_matrix'): pairwise partial-overlap discount using Overlap_Coefficient, then capped to pool.
 */
export function correctAttributions(
  components: TaggedComponent[],
  pools: Record<string, number>,
  horizon: number,
  mode: CorrectionMode = 'cap_and_prorate',
  coefficients: OverlapCoefficient[] = []
): {
  adjustedComponents: TaggedComponent[];
  variableSummaries: Record<
    string,
    {
      sectors: string[];
      isOverlapping: boolean;
      poolPerYear: number;
      yearlyClaimed: number[];
      yearlyAllowed: number[];
      bySectorYear: Record<string, { claimed: number[]; allowed: number[] }>;
    }
  >;
} {
  const safeT = Math.max(1, Math.round(horizon));
  const overlapMap = detectOverlaps(components);

  // Build quick lookup for Mode B pairwise coefficients
  const coeffLookup = (sectorA: string, sectorB: string, variable: string): number => {
    const found = coefficients.find(
      (c) =>
        c.variable === variable &&
        ((c.sectorA === sectorA && c.sectorB === sectorB) ||
          (c.sectorA === sectorB && c.sectorB === sectorA))
    );
    if (found) return Math.min(1, Math.max(0, found.coefficient));
    // Default modest partial-overlap coefficient when table is empty in Mode B
    return 0.5;
  };

  // Clone components so inputs are never mutated
  const adjustedComponents: TaggedComponent[] = components.map((c) => ({
    ...c,
    yearlyStream: [...c.yearlyStream],
  }));

  const grouped: Record<string, TaggedComponent[]> = {};
  for (const c of adjustedComponents) {
    if (!grouped[c.variable]) grouped[c.variable] = [];
    grouped[c.variable].push(c);
  }

  const variableSummaries: Record<
    string,
    {
      sectors: string[];
      isOverlapping: boolean;
      poolPerYear: number;
      yearlyClaimed: number[];
      yearlyAllowed: number[];
      bySectorYear: Record<string, { claimed: number[]; allowed: number[] }>;
    }
  > = {};

  for (const variable of Object.keys(grouped)) {
    const items = grouped[variable];
    const isOverlapping = Boolean(overlapMap[variable]);
    const pool = Math.max(0, pools[variable] ?? Number.POSITIVE_INFINITY);

    const yearlyClaimed = Array(safeT).fill(0);
    const yearlyAllowed = Array(safeT).fill(0);
    const bySectorYear: Record<string, { claimed: number[]; allowed: number[] }> = {};

    for (const item of items) {
      bySectorYear[item.sector] = {
        claimed: [...item.yearlyStream],
        allowed: Array(safeT).fill(0),
      };
    }

    for (let yr = 0; yr < safeT; yr++) {
      const rawVals = items.map((item) => item.yearlyStream[yr] ?? 0);
      const positiveSum = rawVals.reduce((s, v) => s + (v > 0 ? v : 0), 0);
      const rawSum = rawVals.reduce((s, v) => s + v, 0);
      yearlyClaimed[yr] = Number(rawSum.toFixed(6));

      if (!isOverlapping) {
        // Non-overlapping variable passes through untouched
        items.forEach((item, idx) => {
          bySectorYear[item.sector].allowed[yr] = rawVals[idx];
        });
        yearlyAllowed[yr] = Number(rawSum.toFixed(6));
        continue;
      }

      // Compute provisional values per sector
      let provisional = [...rawVals];

      if (mode === 'coefficient_matrix') {
        // Mode B: sequential pairwise partial-overlap haircut ordered by highest claim first
        const indices = rawVals
          .map((v, i) => ({ v, i }))
          .sort((a, b) => b.v - a.v)
          .map((x) => x.i);

        const keptIndices: number[] = [];
        for (const idx of indices) {
          const val = rawVals[idx];
          if (val <= 0) {
            // Never cap negative benefits
            provisional[idx] = val;
            continue;
          }
          let retention = 1.0;
          for (const prevIdx of keptIndices) {
            const c = coeffLookup(items[idx].sector, items[prevIdx].sector, variable);
            retention *= 1 - c * 0.5;
          }
          provisional[idx] = val * retention;
          keptIndices.push(idx);
        }
      }

      // Enforce village ceiling pool on positive benefits only (Mode A exact formula & Mode B safety cap)
      const provPositiveSum = provisional.reduce((s, v) => s + (v > 0 ? v : 0), 0);
      let finalVals = [...provisional];

      if (provPositiveSum > 0 && Number.isFinite(pool)) {
        const allowedPositive = Math.min(provPositiveSum, pool);
        const scale = allowedPositive / provPositiveSum;
        finalVals = provisional.map((v) => (v > 0 ? v * scale : v));
      } else if (pool === 0 && positiveSum > 0) {
        // Pool = 0: zero out positive claims, keep negative benefits untouched
        finalVals = rawVals.map((v) => (v > 0 ? 0 : v));
      }

      let totalAllowedYr = 0;
      items.forEach((item, idx) => {
        const rounded = Number(finalVals[idx].toFixed(6));
        item.yearlyStream[yr] = rounded;
        bySectorYear[item.sector].allowed[yr] = rounded;
        totalAllowedYr += rounded;
      });
      yearlyAllowed[yr] = Number(totalAllowedYr.toFixed(6));
    }

    variableSummaries[variable] = {
      sectors: items.map((i) => i.sector),
      isOverlapping,
      poolPerYear: Number.isFinite(pool) ? pool : 0,
      yearlyClaimed,
      yearlyAllowed,
      bySectorYear,
    };
  }

  return { adjustedComponents, variableSummaries };
}

/**
 * Step 4: bundle_sroi_engine
 * Runs tagger -> detector -> corrector -> discounted PV -> naive vs adjusted SROI & inflation %.
 * Single-sector requests return the exact old SROI result unchanged.
 */
export function runBundleSimulation(
  village: Village,
  sectors: BundleSectorRequest[],
  options?: {
    horizon?: number;
    discountRate?: number;
    mode?: CorrectionMode;
    customPools?: Record<string, number>;
    coefficients?: OverlapCoefficient[];
  }
): BundleSimulationResult {
  const horizon = Math.max(1, Math.min(20, Math.round(options?.horizon ?? DOUBLE_BENEFIT_CONFIG.defaultHorizon)));
  const discountRate = Math.max(0, Math.min(0.25, options?.discountRate ?? DOUBLE_BENEFIT_CONFIG.defaultDiscountRate));
  const mode: CorrectionMode = options?.mode ?? DOUBLE_BENEFIT_CONFIG.defaultMode;
  const pools = { ...computeBenefitPools(village), ...(options?.customPools ?? {}) };
  const coefficients = options?.coefficients ?? DEFAULT_OVERLAP_COEFFICIENTS;

  const validSectors = sectors.filter((s) => s.name && s.investment > 0);
  if (validSectors.length === 0) {
    throw new Error('At least one sector with positive investment is required.');
  }

  const allComponents: TaggedComponent[] = [];
  const singleResultsBySector: Record<string, SimulationResult> = {};

  for (const s of validSectors) {
    const { singleResult, components } = tagSectorBenefits(
      village,
      s.name,
      s.investment,
      horizon,
      discountRate
    );
    singleResultsBySector[s.name] = singleResult;
    allComponents.push(...components);
  }

  const isSingleSector = validSectors.length === 1;
  const { adjustedComponents, variableSummaries } = correctAttributions(
    allComponents,
    pools,
    horizon,
    mode,
    coefficients
  );

  // Per-sector naive vs adjusted PV & SROI
  const perSector: BundleSectorResult[] = validSectors.map((s) => {
    const single = singleResultsBySector[s.name];
    const naivePv = single.pvBenefits;
    const adjItems = adjustedComponents.filter((c) => c.sector === s.name);
    const adjustedPv = isSingleSector
      ? naivePv
      : Number(
          adjItems.reduce((sum, item) => sum + discountStream(item.yearlyStream, discountRate), 0).toFixed(2)
        );
    const naiveSroi = single.sroiRatio;
    const adjustedSroi = isSingleSector
      ? naiveSroi
      : Number((adjustedPv / Math.max(0.1, s.investment)).toFixed(2));

    return {
      sector: s.name,
      investment: s.investment,
      naivePv,
      adjustedPv,
      naiveSroi,
      adjustedSroi,
      removedPv: Number(Math.max(0, naivePv - adjustedPv).toFixed(2)),
      singleSectorResult: single,
    };
  });

  const totalInvestment = Number(validSectors.reduce((s, r) => s + r.investment, 0).toFixed(2));
  const naivePv = Number(perSector.reduce((s, r) => s + r.naivePv, 0).toFixed(2));
  const adjustedPv = Number(perSector.reduce((s, r) => s + r.adjustedPv, 0).toFixed(2));
  const naiveSroi = Number((naivePv / Math.max(0.1, totalInvestment)).toFixed(2));
  const adjustedSroi = Number((adjustedPv / Math.max(0.1, totalInvestment)).toFixed(2));
  const inflationPct =
    adjustedSroi > 0 ? Number((((naiveSroi / adjustedSroi) - 1) * 100).toFixed(1)) : 0;

  const regLookup = Object.fromEntries(BENEFIT_VARIABLE_REGISTRY.map((b) => [b.id, b]));

  const overlaps: OverlapDetail[] = [];
  const allVariables: BundleSimulationResult['allVariables'] = [];

  for (const variable of Object.keys(variableSummaries)) {
    const summary = variableSummaries[variable];
    const meta = regLookup[variable] ?? {
      id: variable,
      name: variable,
      unit: 'Rs lakh/yr',
    };
    const claimedTotal = Number(summary.yearlyClaimed.reduce((a, b) => a + b, 0).toFixed(3));
    const allowedTotal = Number(summary.yearlyAllowed.reduce((a, b) => a + b, 0).toFixed(3));
    const removedTotal = Number(Math.max(0, claimedTotal - allowedTotal).toFixed(3));
    const claimedPv = Number(discountStream(summary.yearlyClaimed, discountRate).toFixed(3));
    const allowedPv = Number(discountStream(summary.yearlyAllowed, discountRate).toFixed(3));
    const removedPv = Number(Math.max(0, claimedPv - allowedPv).toFixed(3));

    allVariables.push({
      variable,
      variableName: meta.name,
      unit: meta.unit,
      sectors: summary.sectors,
      isOverlapping: summary.isOverlapping,
      claimedTotal,
      allowedTotal,
      removedTotal,
      poolTotal: Number((summary.poolPerYear * horizon).toFixed(3)),
    });

    if (summary.isOverlapping) {
      const bySector = summary.sectors.map((sec) => {
        const sClaimed = Number(
          summary.bySectorYear[sec].claimed.reduce((a, b) => a + b, 0).toFixed(3)
        );
        const sAllowed = Number(
          summary.bySectorYear[sec].allowed.reduce((a, b) => a + b, 0).toFixed(3)
        );
        return {
          sector: sec,
          claimed: sClaimed,
          allowed: sAllowed,
          removed: Number(Math.max(0, sClaimed - sAllowed).toFixed(3)),
          scaleFactor: sClaimed > 0 ? Number((sAllowed / sClaimed).toFixed(4)) : 1,
        };
      });

      overlaps.push({
        variable,
        variableName: meta.name,
        unit: meta.unit,
        sectors: summary.sectors,
        poolPerYear: summary.poolPerYear,
        poolTotal: Number((summary.poolPerYear * horizon).toFixed(3)),
        claimed: claimedTotal,
        allowed: allowedTotal,
        removed: removedTotal,
        claimedPv,
        allowedPv,
        removedPv,
        inflationPct:
          allowedTotal > 0 ? Number((((claimedTotal / allowedTotal) - 1) * 100).toFixed(1)) : 0,
        bySector,
        yearlyClaimed: summary.yearlyClaimed,
        yearlyAllowed: summary.yearlyAllowed,
      });
    }
  }

  // Yearly totals for Chart.js trend chart
  const discountFactors = getDiscountFactors(horizon, discountRate);
  const yearlyTotals = Array.from({ length: horizon }, (_, yr) => {
    const naive = Number(
      allComponents.reduce((s, c) => s + (c.yearlyStream[yr] ?? 0), 0).toFixed(2)
    );
    const adjusted = Number(
      adjustedComponents.reduce((s, c) => s + (c.yearlyStream[yr] ?? 0), 0).toFixed(2)
    );
    return {
      year: yr + 1,
      naive,
      adjusted,
      naiveDiscounted: Number((naive * discountFactors[yr]).toFixed(2)),
      adjustedDiscounted: Number((adjusted * discountFactors[yr]).toFixed(2)),
    };
  });

  const flags: string[] = [];
  if (isSingleSector) {
    flags.push('SINGLE_SECTOR_REGRESSION_EXACT');
  }
  if (overlaps.length > 0) {
    flags.push('OVERLAP_DETECTED');
  }
  if (overlaps.some((o) => o.removed > 0)) {
    flags.push('POOL_CAP_APPLIED');
  }
  if (mode === 'coefficient_matrix') {
    flags.push('MODE_B_COEFFICIENTS_APPLIED');
  }

  const modeLabel =
    mode === 'cap_and_prorate'
      ? 'Mode A (Cap-and-Prorate)'
      : 'Mode B (Pairwise Coefficient Matrix with Pool Cap)';

  return {
    villageId: village.id,
    villageName: village.name,
    district: village.district,
    horizon,
    discountRate,
    mode,
    singleSectorExactMatch: isSingleSector,
    perSector,
    bundle: {
      totalInvestment,
      naivePv,
      adjustedPv,
      naiveSroi,
      adjustedSroi,
      inflationPct,
      removedPv: Number(Math.max(0, naivePv - adjustedPv).toFixed(2)),
    },
    overlaps,
    allVariables,
    yearlyTotals,
    flags,
    assumptionsNote: `Correction mode: ${modeLabel} | Horizon: ${horizon} years | Social discount rate: ${(discountRate * 100).toFixed(1)}% | Village pools use config placeholders (marked TODO for literature calibration).`,
  };
}

/**
 * Worked example verification helper (matches user specification in Rs lakh per year):
 * Variable agri_income_gain, village pool = 6.0.
 * Claims: Rural Roads 3.0, Micro-Irrigation 4.0, Cold Storage 2.5 => Sum 9.5 > 6.0.
 * Expected Mode A: scale = 6.0/9.5 = 0.6316; roads 1.895, irrigation 2.526, cold storage 1.579; total 6.0; inflation 58.3%.
 * Drinking Water health_cost_saved = 2.2 must remain unchanged.
 */
export function runWorkedExample(): {
  variable: string;
  pool: number;
  sumClaimed: number;
  scale: number;
  inflationPct: number;
  adjustedClaims: { sector: string; variable: string; claimed: number; allowed: number; removed: number }[];
} {
  const components: TaggedComponent[] = [
    { sector: 'Rural Roads', variable: 'agri_income_gain', yearlyStream: [3.0] },
    { sector: 'Micro-Irrigation', variable: 'agri_income_gain', yearlyStream: [4.0] },
    { sector: 'Cold Storage', variable: 'agri_income_gain', yearlyStream: [2.5] },
    { sector: 'Drinking Water', variable: 'health_cost_saved', yearlyStream: [2.2] },
  ];
  const { variableSummaries } = correctAttributions(
    components,
    { agri_income_gain: 6.0, health_cost_saved: 5.0 },
    1,
    'cap_and_prorate'
  );
  const agri = variableSummaries['agri_income_gain'];
  const water = variableSummaries['health_cost_saved'];
  const sumClaimed = agri.yearlyClaimed[0];
  const totalAllowed = agri.yearlyAllowed[0];

  return {
    variable: 'agri_income_gain',
    pool: 6.0,
    sumClaimed,
    scale: Number((totalAllowed / sumClaimed).toFixed(4)),
    inflationPct: Number((((sumClaimed / totalAllowed) - 1) * 100).toFixed(1)),
    adjustedClaims: [
      ...agri.sectors.map((sec) => {
        const claimed = agri.bySectorYear[sec].claimed[0];
        const allowed = Number(agri.bySectorYear[sec].allowed[0].toFixed(3));
        return {
          sector: sec,
          variable: 'agri_income_gain',
          claimed,
          allowed,
          removed: Number((claimed - allowed).toFixed(3)),
        };
      }),
      {
        sector: 'Drinking Water',
        variable: 'health_cost_saved',
        claimed: water.bySectorYear['Drinking Water'].claimed[0],
        allowed: Number(water.bySectorYear['Drinking Water'].allowed[0].toFixed(3)),
        removed: 0,
      },
    ],
  };
}

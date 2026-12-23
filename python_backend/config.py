"""Configuration constants for the MS-DSP Python/Flask backend.

Every placeholder coefficient below is explicitly marked with a TODO so it can
be replaced with literature-calibrated values before policy deployment.
"""

from pathlib import Path
from typing import Dict

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "msdsp.sqlite"
RESULTS_DIR = BASE_DIR / "results"

# Core simulation defaults
DEFAULT_HORIZON: int = 5
DEFAULT_DISCOUNT_RATE: float = 0.035  # 3.5% social discount rate
DEFAULT_CORRECTION_MODE: str = "cap_and_prorate"  # "cap_and_prorate" | "coefficient_matrix"

# Mode B fallback coefficient when Overlap_Coefficient table is empty
DEFAULT_PAIRWISE_COEFF: float = 0.50

# Village benefit-pool placeholder parameters
# TODO: replace with literature-based value and cite (NABARD / NITI Aayog / DES Karnataka)
MAX_UPLIFT_FRACTION: float = 0.35
# TODO: replace with literature-based value and cite (annual baseline agri income Rs lakh / irrigated acre)
ANNUAL_AGRI_INCOME_PER_ACRE_LAKHS: float = 0.32
# TODO: replace with literature-based value and cite (annual baseline agri income Rs lakh / resident fallback)
ANNUAL_AGRI_INCOME_PER_CAPITA_LAKHS: float = 0.012
# TODO: replace with literature-based value and cite (CIPHET post-harvest loss recovery ceiling)
MAX_POST_HARVEST_RECOVERY_FRACTION: float = 0.82
# TODO: replace with literature-based value and cite (perishable crop value Rs lakh / irrigated acre)
PERISHABLE_CROP_VALUE_PER_ACRE_LAKHS: float = 0.42
# TODO: replace with literature-based value and cite (PMGSY / Asher & Novosad 2020 travel time value)
MAX_TRAVEL_TIME_VALUE_PER_CAPITA_LAKHS: float = 0.0045
# TODO: replace with literature-based value and cite (NFHS-5 / Jal Jeevan Mission avoided health costs)
MAX_HEALTH_COST_SAVED_PER_HH_LAKHS: float = 0.022
# TODO: replace with literature-based value and cite (Saubhagya / MNRE fuel offset savings)
MAX_ENERGY_COST_SAVED_PER_HH_LAKHS: float = 0.018
# TODO: replace with literature-based value and cite (NSSO Time Use Survey women's time value)
MAX_WOMEN_TIME_SAVED_PER_HH_LAKHS: float = 0.020

# Commissioning ramp weights for years 1..T (mirrors single-sector 5-year PV factor 3.93)
def ramp_weights(horizon: int) -> list[float]:
    """Return commissioning utilization factor per year (Year 1: 0.5, Year 2: 0.9, Year 3+: 1.0)."""
    weights: list[float] = []
    for yr in range(1, max(1, horizon) + 1):
        if yr == 1:
            weights.append(0.50)
        elif yr == 2:
            weights.append(0.90)
        else:
            weights.append(1.00)
    return weights


CORE_SECTORS: tuple[str, ...] = (
    "Rural Roads",
    "Drinking Water",
    "Micro-Irrigation",
    "Solar Microgrids",
    "Cold Storage",
)

# Registry seed: (id, name, unit, pool_formula, description)
BENEFIT_VARIABLES_SEED: list[tuple[str, str, str, str, str]] = [
    (
        "agri_income_gain",
        "Agricultural Income Gain",
        "Rs lakh/yr",
        "agricultural_income * max_uplift_fraction",
        "Combined annual net farm income uplift across connectivity, irrigation, and storage. "
        "TODO: replace with literature-based value and cite.",
    ),
    (
        "post_harvest_loss_reduction",
        "Post-Harvest Loss Reduction",
        "Rs lakh/yr",
        "perishable_crop_value * (perishable_loss_pct / 100) * max_recovery_fraction",
        "Avoided spoilage value of perishable produce. "
        "TODO: replace with literature-based value and cite.",
    ),
    (
        "travel_time_saved",
        "Travel Time Saved",
        "Rs lakh/yr",
        "population * max_travel_time_value_per_capita",
        "Monetized daily commuting and market transit time savings. "
        "TODO: replace with literature-based value and cite.",
    ),
    (
        "health_cost_saved",
        "Health Cost Saved",
        "Rs lakh/yr",
        "households * max_health_cost_saved_per_hh",
        "Avoided household medical expenditure from safe water and clean power. "
        "TODO: replace with literature-based value and cite.",
    ),
    (
        "energy_cost_saved",
        "Energy Cost Saved",
        "Rs lakh/yr",
        "max(unelectrified_hh, households * 0.25) * max_energy_cost_saved_per_hh",
        "Fuel and diesel savings from decentralized solar microgrids. "
        "TODO: replace with literature-based value and cite.",
    ),
    (
        "women_time_saved",
        "Women Time Saved",
        "Rs lakh/yr",
        "households * max_women_time_saved_per_hh",
        "Time saved from water collection and fuelwood gathering. "
        "TODO: replace with literature-based value and cite.",
    ),
]

# Sector -> Benefit Variable shares (must sum to 1.0 per sector)
SECTOR_BENEFIT_MAP_SEED: list[tuple[str, str, float, str]] = [
    ("Rural Roads", "agri_income_gain", 0.40, "roads_market_access_v1"),
    ("Rural Roads", "travel_time_saved", 0.35, "roads_transit_time_v1"),
    ("Rural Roads", "post_harvest_loss_reduction", 0.25, "roads_spoilage_cut_v1"),
    ("Drinking Water", "health_cost_saved", 0.55, "water_disease_reduction_v1"),
    ("Drinking Water", "women_time_saved", 0.45, "water_fetching_time_v1"),
    ("Micro-Irrigation", "agri_income_gain", 0.72, "irrigation_yield_uplift_v1"),
    ("Micro-Irrigation", "women_time_saved", 0.28, "irrigation_labor_saving_v1"),
    ("Solar Microgrids", "energy_cost_saved", 0.60, "solar_fuel_offset_v1"),
    ("Solar Microgrids", "health_cost_saved", 0.22, "solar_clean_air_v1"),
    ("Solar Microgrids", "women_time_saved", 0.18, "solar_drudgery_cut_v1"),
    ("Cold Storage", "post_harvest_loss_reduction", 0.58, "cold_spoilage_cut_v1"),
    ("Cold Storage", "agri_income_gain", 0.42, "cold_price_realization_v1"),
]

SECTOR_SHARE_LOOKUP: Dict[str, list[tuple[str, float]]] = {}
for _sec, _var, _share, _ref in SECTOR_BENEFIT_MAP_SEED:
    SECTOR_SHARE_LOOKUP.setdefault(_sec, []).append((_var, _share))

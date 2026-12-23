"""Rule-based deterministic SROI engine for five rural infrastructure sectors.

Uses NumPy when installed (with pure-Python math fallback for minimal offline
environments) while keeping exact parity with the web platform's SROI model.
"""

from __future__ import annotations

import math
from typing import Any, Callable

try:
    import numpy as np  # type: ignore
except ImportError:  # pragma: no cover
    np = None  # type: ignore

DISCOUNTED_OPERATIONAL_FACTOR = 3.93


def _exp(val: float) -> float:
    return float(np.exp(val)) if np is not None else math.exp(val)


def _sector_params(village: dict[str, Any], sector: str) -> dict[str, float]:
    """Return required budget, min viable budget, peak SROI multiplier, and labor share."""
    pop = float(village["population"])
    road_km = float(village["road_length_km"])
    water_def = float(village["water_deficit_liters"])
    unelec_hh = float(village["unelectrified_hh"])
    loss_pct = float(village["perishable_loss_percent"])
    acres = float(village["irrigated_land_acres"])
    primary_bonus = (
        0.45 if sector.strip().lower() == str(village["primary_deprivation_sector"]).lower() else 0.0
    )

    if sector == "Rural Roads":
        target_km = max(3.5, pop / 380.0)
        gap_km = max(1.5, target_km - road_km)
        req = max(18.0, round(gap_km * 12.0))
        min_v = max(12.0, min(20.0, round(req * 0.25)))
        peak = 2.45 + min(0.65, (gap_km / max(1.5, road_km)) * 0.12) + min(0.35, pop / 18000.0) + primary_bonus
        return {"required": req, "min_viable": min_v, "peak": peak, "labor_share": 0.24}

    if sector == "Drinking Water":
        req = max(18.0, round((water_def / 1000.0) * 1.8 + pop * 0.008))
        min_v = max(10.0, min(22.0, round(req * 0.24)))
        per_cap = water_def / max(500.0, pop)
        peak = 2.75 + min(0.75, per_cap * 0.09) + primary_bonus
        return {"required": req, "min_viable": min_v, "peak": peak, "labor_share": 0.20}

    if sector == "Micro-Irrigation":
        req = max(24.0, round(12.0 + acres * 0.35))
        min_v = max(8.0, min(18.0, round(req * 0.20)))
        peak = 3.15 + min(0.75, acres / 800.0) + min(0.35, water_def / 90000.0) + primary_bonus
        return {"required": req, "min_viable": min_v, "peak": peak, "labor_share": 0.18}

    if sector == "Solar Microgrids":
        req = max(18.0, round(8.0 + unelec_hh * 0.75 + pop * 0.002))
        min_v = max(8.0, min(16.0, round(req * 0.22)))
        total_hh = max(100.0, round(pop / 4.5))
        peak = 2.15 + min(0.95, (unelec_hh / total_hh) * 9.0) + primary_bonus
        return {"required": req, "min_viable": min_v, "peak": peak, "labor_share": 0.14}

    if sector == "Cold Storage":
        load_idx = acres * (loss_pct / 100.0)
        req = max(28.0, round(22.0 + load_idx * 0.45))
        min_v = max(15.0, min(25.0, round(req * 0.42)))
        peak = 2.20 + min(1.25, (loss_pct / 45.0) * 1.25) + min(0.35, acres / 1000.0) + primary_bonus
        return {"required": req, "min_viable": min_v, "peak": peak, "labor_share": 0.15}

    req = max(20.0, round(12.0 + pop * 0.008))
    min_v = max(8.0, min(18.0, round(req * 0.28)))
    return {"required": req, "min_viable": min_v, "peak": 2.25 + min(0.4, pop / 15000.0) + primary_bonus, "labor_share": 0.18}


def _evaluate_sector(village: dict[str, Any], sector: str, raw_investment: float) -> dict[str, Any]:
    """Single-sector SROI evaluation returning PV of social benefits / investment."""
    investment = max(0.1, float(raw_investment))
    p = _sector_params(village, sector)
    req, min_v, peak, labor_share = p["required"], p["min_viable"], p["peak"], p["labor_share"]

    if investment < min_v:
        ratio = investment / min_v
        comm = math.pow(ratio, 1.85)
        cov = min(1.0, (investment / req) * comm)
        effective_units = investment * comm
    elif investment <= req:
        span = max(1.0, req - min_v)
        progress = (investment - min_v) / span
        comm = 0.82 + 0.18 * min(1.0, progress)
        cov = min(1.0, investment / req)
        effective_units = investment * comm
    else:
        cov = 1.0
        excess = investment - req
        excess_eff = req * 0.35 * (1.0 - _exp(-excess / max(1.0, req * 0.7)))
        effective_units = req + excess_eff

    annual_factor = (peak - labor_share) / DISCOUNTED_OPERATIONAL_FACTOR
    pv_ops = effective_units * annual_factor * DISCOUNTED_OPERATIONAL_FACTOR
    pv_wages = min(investment, req * 1.15) * labor_share
    pv_benefits = round(pv_ops + pv_wages, 2)
    sroi_ratio = round(pv_benefits / investment, 2)

    return {
        "sector": sector,
        "investment": investment,
        "pv_benefits": pv_benefits,
        "sroi_ratio": sroi_ratio,
        "required_budget": req,
        "minimum_viable_budget": min_v,
        "coverage_percent": min(100, round(cov * 100)),
    }


def simulate_rural_roads(village: dict[str, Any], investment: float) -> dict[str, Any]:
    """Compute Rural Roads single-sector SROI."""
    return _evaluate_sector(village, "Rural Roads", investment)


def simulate_drinking_water(village: dict[str, Any], investment: float) -> dict[str, Any]:
    """Compute Drinking Water single-sector SROI."""
    return _evaluate_sector(village, "Drinking Water", investment)


def simulate_micro_irrigation(village: dict[str, Any], investment: float) -> dict[str, Any]:
    """Compute Micro-Irrigation single-sector SROI."""
    return _evaluate_sector(village, "Micro-Irrigation", investment)


def simulate_solar_microgrids(village: dict[str, Any], investment: float) -> dict[str, Any]:
    """Compute Solar Microgrids single-sector SROI."""
    return _evaluate_sector(village, "Solar Microgrids", investment)


def simulate_cold_storage(village: dict[str, Any], investment: float) -> dict[str, Any]:
    """Compute Cold Storage single-sector SROI."""
    return _evaluate_sector(village, "Cold Storage", investment)


SECTOR_FUNCTIONS: dict[str, Callable[[dict[str, Any], float], dict[str, Any]]] = {
    "Rural Roads": simulate_rural_roads,
    "Drinking Water": simulate_drinking_water,
    "Micro-Irrigation": simulate_micro_irrigation,
    "Solar Microgrids": simulate_solar_microgrids,
    "Cold Storage": simulate_cold_storage,
}

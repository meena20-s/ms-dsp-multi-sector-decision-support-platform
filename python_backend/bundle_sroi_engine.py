"""Bundle SROI Engine orchestrating tagger, detector, corrector, and PV discounting."""

from __future__ import annotations

from typing import Any, Optional

import config
from attribution_corrector import correct_attributions
from benefit_tagger import TaggedBenefit, discount_factors, tag_sector_benefits


def compute_village_pools(village: dict[str, Any]) -> dict[str, float]:
    """Compute annual benefit ceiling pools (Rs lakh/yr) from Village_Data parameters.

    All formulas use placeholders from config.py marked TODO.
    """
    pop = float(village["population"])
    households = max(100.0, round(pop / 4.5))
    acres = float(village["irrigated_land_acres"])
    loss_pct = float(village["perishable_loss_percent"])
    unelec_hh = float(village["unelectrified_hh"])
    agri_income = float(
        village.get("agricultural_income_lakhs")
        or max(
            15.0,
            acres * config.ANNUAL_AGRI_INCOME_PER_ACRE_LAKHS
            + pop * config.ANNUAL_AGRI_INCOME_PER_CAPITA_LAKHS * 0.35,
        )
    )
    perishable_crop_val = max(12.0, acres * config.PERISHABLE_CROP_VALUE_PER_ACRE_LAKHS)

    return {
        "agri_income_gain": round(agri_income * config.MAX_UPLIFT_FRACTION, 4),
        "post_harvest_loss_reduction": round(
            perishable_crop_val * (loss_pct / 100.0) * config.MAX_POST_HARVEST_RECOVERY_FRACTION,
            4,
        ),
        "travel_time_saved": round(pop * config.MAX_TRAVEL_TIME_VALUE_PER_CAPITA_LAKHS, 4),
        "health_cost_saved": round(households * config.MAX_HEALTH_COST_SAVED_PER_HH_LAKHS, 4),
        "energy_cost_saved": round(
            max(unelec_hh, households * 0.25) * config.MAX_ENERGY_COST_SAVED_PER_HH_LAKHS, 4
        ),
        "women_time_saved": round(households * config.MAX_WOMEN_TIME_SAVED_PER_HH_LAKHS, 4),
    }


def _discount_pv(stream: list[float], discount_rate: float) -> float:
    factors = discount_factors(len(stream), discount_rate)
    return sum(v * f for v, f in zip(stream, factors))


def run_bundle_simulation(
    village: dict[str, Any],
    sectors: list[dict[str, Any]],
    horizon: int = config.DEFAULT_HORIZON,
    discount_rate: float = config.DEFAULT_DISCOUNT_RATE,
    mode: str = config.DEFAULT_CORRECTION_MODE,
    custom_pools: Optional[dict[str, float]] = None,
    coefficients: Optional[list[dict[str, Any]]] = None,
) -> dict[str, Any]:
    """Evaluate a multi-sector bundle with automatic overlap detection and correction."""
    valid_sectors = [
        {"name": str(s["name"]).strip(), "investment": float(s["investment"])}
        for s in sectors
        if s.get("name") and float(s.get("investment", 0.0)) > 0.0
    ]
    if not valid_sectors:
        raise ValueError("At least one sector with positive investment is required.")

    safe_t = max(1, int(horizon))
    safe_r = max(0.0, float(discount_rate))
    pools = {**compute_village_pools(village), **(custom_pools or {})}

    all_components: list[TaggedBenefit] = []
    single_results: dict[str, dict[str, Any]] = {}
    for entry in valid_sectors:
        single_res, comps = tag_sector_benefits(
            village, entry["name"], entry["investment"], safe_t, safe_r
        )
        single_results[entry["name"]] = single_res
        all_components.extend(comps)

    is_single = len(valid_sectors) == 1
    adjusted_components, summaries = correct_attributions(
        all_components, pools, safe_t, mode=mode, coefficients=coefficients
    )

    per_sector: list[dict[str, Any]] = []
    for entry in valid_sectors:
        name = entry["name"]
        inv = entry["investment"]
        single = single_results[name]
        naive_pv = float(single["pv_benefits"])
        if is_single:
            adj_pv = naive_pv
            adj_sroi = float(single["sroi_ratio"])
        else:
            adj_pv = round(
                sum(_discount_pv(c.yearly_stream, safe_r) for c in adjusted_components if c.sector == name),
                2,
            )
            adj_sroi = round(adj_pv / max(0.1, inv), 2)
        per_sector.append(
            {
                "sector": name,
                "investment": inv,
                "naive_pv": naive_pv,
                "adjusted_pv": adj_pv,
                "naive_sroi": float(single["sroi_ratio"]),
                "adjusted_sroi": adj_sroi,
            }
        )

    total_investment = round(sum(s["investment"] for s in per_sector), 2)
    naive_pv_total = round(sum(s["naive_pv"] for s in per_sector), 2)
    adj_pv_total = round(sum(s["adjusted_pv"] for s in per_sector), 2)
    naive_sroi = round(naive_pv_total / max(0.1, total_investment), 2)
    adj_sroi = round(adj_pv_total / max(0.1, total_investment), 2)
    inflation_pct = round(((naive_sroi / adj_sroi) - 1.0) * 100.0, 1) if adj_sroi > 0.0 else 0.0

    overlaps: list[dict[str, Any]] = []
    for var, summary in summaries.items():
        if not summary["is_overlapping"]:
            continue
        claimed = round(sum(summary["yearly_claimed"]), 3)
        allowed = round(sum(summary["yearly_allowed"]), 3)
        removed = round(max(0.0, claimed - allowed), 3)
        overlaps.append(
            {
                "variable": var,
                "sectors": summary["sectors"],
                "claimed": claimed,
                "allowed": allowed,
                "removed": removed,
                "pool_per_year": summary["pool_per_year"],
            }
        )

    flags: list[str] = []
    if is_single:
        flags.append("SINGLE_SECTOR_REGRESSION_EXACT")
    if overlaps:
        flags.append("OVERLAP_DETECTED")
    if any(o["removed"] > 0 for o in overlaps):
        flags.append("POOL_CAP_APPLIED")
    if mode == "coefficient_matrix":
        flags.append("MODE_B_COEFFICIENTS_APPLIED")

    return {
        "village_id": village["id"],
        "village_name": village["name"],
        "horizon": safe_t,
        "discount_rate": safe_r,
        "mode": mode,
        "per_sector": per_sector,
        "bundle": {
            "total_investment": total_investment,
            "naive_pv": naive_pv_total,
            "adjusted_pv": adj_pv_total,
            "naive_sroi": naive_sroi,
            "adjusted_sroi": adj_sroi,
            "inflation_pct": inflation_pct,
        },
        "overlaps": overlaps,
        "flags": flags,
    }

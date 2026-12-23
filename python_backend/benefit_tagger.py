"""Wraps single-sector SROI functions and emits tagged yearly benefit streams."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import config
from sroi_engine import SECTOR_FUNCTIONS


@dataclass(frozen=True)
class TaggedBenefit:
    """One sector's annual benefit claim for a single benefit variable."""

    sector: str
    variable: str
    yearly_stream: list[float]  # length T, index 0 = Year 1


def discount_factors(horizon: int, discount_rate: float) -> list[float]:
    """Compute standard present-value discount factors 1 / (1 + r)^t for t = 1..T."""
    safe_t = max(1, int(horizon))
    safe_r = max(0.0, float(discount_rate))
    return [1.0 / ((1.0 + safe_r) ** t) for t in range(1, safe_t + 1)]


def tag_sector_benefits(
    village: dict[str, Any],
    sector: str,
    investment: float,
    horizon: int = config.DEFAULT_HORIZON,
    discount_rate: float = config.DEFAULT_DISCOUNT_RATE,
) -> tuple[dict[str, Any], list[TaggedBenefit]]:
    """Run the existing single-sector function and split PV into tagged yearly streams."""
    if sector not in SECTOR_FUNCTIONS:
        raise ValueError(f"Unsupported sector: {sector}")

    single_result = SECTOR_FUNCTIONS[sector](village, investment)
    mappings = config.SECTOR_SHARE_LOOKUP.get(sector, [("agri_income_gain", 1.0)])
    total_share = sum(share for _, share in mappings) or 1.0

    ramps = config.ramp_weights(horizon)
    factors = discount_factors(horizon, discount_rate)
    discounted_weight_sum = sum(r * f for r, f in zip(ramps, factors)) or 1.0
    annual_base = float(single_result["pv_benefits"]) / discounted_weight_sum

    components: list[TaggedBenefit] = []
    for variable, share in mappings:
        norm_share = share / total_share
        stream = [round(annual_base * norm_share * w, 6) for w in ramps]
        components.append(TaggedBenefit(sector=sector, variable=variable, yearly_stream=stream))

    return single_result, components

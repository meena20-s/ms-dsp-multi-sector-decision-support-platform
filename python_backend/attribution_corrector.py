"""Cross-sector double-benefit attribution corrector.

Supports two selectable modes:
- Mode A ("cap_and_prorate", default): for each overlapping variable and year,
  allowed = min(sum_positive_claims, pool); adjusted = claim * allowed / sum_positive_claims.
- Mode B ("coefficient_matrix"): applies pairwise Overlap_Coefficient reductions
  ordered from largest claim to smallest, while always capping total positive claims <= pool.

Invariants:
- Non-overlapping variables pass through untouched.
- Negative benefits are never capped.
- Zero pool or zero claims never cause division-by-zero errors.
"""

from __future__ import annotations

from typing import Any, Iterable, Optional

import config
from benefit_tagger import TaggedBenefit
from overlap_detector import detect_overlaps, group_by_variable


def _lookup_coefficient(
    sector_a: str,
    sector_b: str,
    variable: str,
    coefficients: list[dict[str, Any]],
) -> float:
    """Lookup symmetric pairwise overlap coefficient (0..1) for a variable."""
    for row in coefficients:
        if row.get("variable") != variable:
            continue
        sa, sb = row.get("sector_a"), row.get("sector_b")
        if (sa == sector_a and sb == sector_b) or (sa == sector_b and sb == sector_a):
            return max(0.0, min(1.0, float(row.get("coefficient", 0.0))))
    return config.DEFAULT_PAIRWISE_COEFF


def correct_attributions(
    components: Iterable[TaggedBenefit],
    pools: dict[str, float],
    horizon: int,
    mode: str = config.DEFAULT_CORRECTION_MODE,
    coefficients: Optional[list[dict[str, Any]]] = None,
) -> tuple[list[TaggedBenefit], dict[str, dict[str, Any]]]:
    """Apply overlap correction to tagged yearly benefit streams."""
    comp_list = [
        TaggedBenefit(sector=c.sector, variable=c.variable, yearly_stream=list(c.yearly_stream))
        for c in components
    ]
    coeff_rows = coefficients or []
    overlaps = detect_overlaps(comp_list)
    grouped = group_by_variable(comp_list)
    safe_t = max(1, int(horizon))

    adjusted_all: list[TaggedBenefit] = []
    summaries: dict[str, dict[str, Any]] = {}

    for variable, items in grouped.items():
        is_overlapping = variable in overlaps
        pool = float(pools[variable]) if variable in pools else float("inf")
        if pool != float("inf"):
            pool = max(0.0, pool)

        yearly_claimed: list[float] = []
        yearly_allowed: list[float] = []
        by_sector: dict[str, dict[str, list[float]]] = {
            item.sector: {"claimed": list(item.yearly_stream), "allowed": [0.0] * safe_t}
            for item in items
        }

        adjusted_streams: list[list[float]] = [[0.0] * safe_t for _ in items]

        for yr in range(safe_t):
            raw_vals = [float(item.yearly_stream[yr]) if yr < len(item.yearly_stream) else 0.0 for item in items]
            raw_sum = sum(raw_vals)
            yearly_claimed.append(round(raw_sum, 6))

            if not is_overlapping:
                for idx, val in enumerate(raw_vals):
                    adjusted_streams[idx][yr] = val
                    by_sector[items[idx].sector]["allowed"][yr] = val
                yearly_allowed.append(round(raw_sum, 6))
                continue

            provisional = list(raw_vals)

            if mode == "coefficient_matrix":
                order = sorted(range(len(raw_vals)), key=lambda i: raw_vals[i], reverse=True)
                kept: list[int] = []
                for idx in order:
                    val = raw_vals[idx]
                    if val <= 0.0:
                        provisional[idx] = val
                        continue
                    retention = 1.0
                    for prev_idx in kept:
                        c = _lookup_coefficient(items[idx].sector, items[prev_idx].sector, variable, coeff_rows)
                        retention *= 1.0 - (c * 0.5)
                    provisional[idx] = val * retention
                    kept.append(idx)

            prov_pos_sum = sum(v for v in provisional if v > 0.0)
            final_vals = list(provisional)

            if prov_pos_sum > 0.0:
                if pool == 0.0:
                    final_vals = [0.0 if v > 0.0 else v for v in raw_vals]
                elif pool < float("inf"):
                    allowed_pos = min(prov_pos_sum, pool)
                    scale = allowed_pos / prov_pos_sum
                    final_vals = [v * scale if v > 0.0 else v for v in provisional]

            total_yr = 0.0
            for idx, val in enumerate(final_vals):
                rounded = round(val, 6)
                adjusted_streams[idx][yr] = rounded
                by_sector[items[idx].sector]["allowed"][yr] = rounded
                total_yr += rounded
            yearly_allowed.append(round(total_yr, 6))

        for idx, item in enumerate(items):
            adjusted_all.append(
                TaggedBenefit(sector=item.sector, variable=variable, yearly_stream=adjusted_streams[idx])
            )

        summaries[variable] = {
            "sectors": [item.sector for item in items],
            "is_overlapping": is_overlapping,
            "pool_per_year": pool if pool < float("inf") else 0.0,
            "yearly_claimed": yearly_claimed,
            "yearly_allowed": yearly_allowed,
            "by_sector": by_sector,
        }

    return adjusted_all, summaries

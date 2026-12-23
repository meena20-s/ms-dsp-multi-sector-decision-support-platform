"""Groups tagged benefit components and detects cross-sector overlaps."""

from __future__ import annotations

from collections import defaultdict
from typing import Iterable

try:
    import pandas as pd  # type: ignore
except ImportError:  # pragma: no cover
    pd = None  # type: ignore

from benefit_tagger import TaggedBenefit


def group_by_variable(components: Iterable[TaggedBenefit]) -> dict[str, list[TaggedBenefit]]:
    """Group tagged components by benefit variable while preserving insertion order."""
    grouped: dict[str, list[TaggedBenefit]] = defaultdict(list)
    for comp in components:
        grouped[comp.variable].append(comp)
    return dict(grouped)


def detect_overlaps(components: Iterable[TaggedBenefit]) -> dict[str, list[str]]:
    """Return mapping of variable -> list of distinct sectors when >= 2 sectors claim it."""
    comp_list = list(components)
    if pd is not None and comp_list:
        df = pd.DataFrame([{"variable": c.variable, "sector": c.sector} for c in comp_list])
        overlaps: dict[str, list[str]] = {}
        for var, grp in df.groupby("variable", sort=False):
            sectors = list(dict.fromkeys(grp["sector"].tolist()))
            if len(sectors) >= 2:
                overlaps[str(var)] = sectors
        return overlaps

    grouped = group_by_variable(comp_list)
    overlaps = {}
    for var, items in grouped.items():
        sectors = list(dict.fromkeys(item.sector for item in items))
        if len(sectors) >= 2:
            overlaps[var] = sectors
    return overlaps

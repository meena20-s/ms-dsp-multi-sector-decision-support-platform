"""Benchmark script evaluating all villages across every 2..5 sector combination.

Writes results to python_backend/results/benchmark.csv and prints summary statistics.
Usage:
    python3 migrate.py
    python3 benchmark.py
"""

from __future__ import annotations

import csv
import itertools
from statistics import mean, median

try:
    import pandas as pd  # type: ignore
except ImportError:  # pragma: no cover
    pd = None  # type: ignore

import config
import db
from bundle_sroi_engine import run_bundle_simulation


def main(default_investment: float = 35.0) -> None:
    """Run all village x sector-combination bundles and save benchmark CSV."""
    db.run_migration()
    villages = db.fetch_all_villages()
    if not villages:
        raise RuntimeError("No villages in Village_Data. Run python3 migrate.py first.")

    config.RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    out_csv = config.RESULTS_DIR / "benchmark.csv"

    records: list[dict] = []
    for v in villages:
        for size in range(2, len(config.CORE_SECTORS) + 1):
            for combo in itertools.combinations(config.CORE_SECTORS, size):
                sectors = [{"name": s, "investment": default_investment} for s in combo]
                res = run_bundle_simulation(v, sectors, mode="cap_and_prorate")
                records.append(
                    {
                        "village_id": v["id"],
                        "village_name": v["name"],
                        "sector_count": size,
                        "sectors": " | ".join(combo),
                        "naive_sroi": res["bundle"]["naive_sroi"],
                        "adjusted_sroi": res["bundle"]["adjusted_sroi"],
                        "inflation_pct": res["bundle"]["inflation_pct"],
                        "overlap_count": len(res["overlaps"]),
                    }
                )

    if pd is not None:
        df = pd.DataFrame(records)
        df.to_csv(out_csv, index=False)
        print(f"Saved {len(df)} benchmark rows to {out_csv}")
        print(df[["naive_sroi", "adjusted_sroi", "inflation_pct"]].describe().round(2))
    else:
        with out_csv.open("w", newline="", encoding="utf-8") as fh:
            writer = csv.DictWriter(fh, fieldnames=list(records[0].keys()))
            writer.writeheader()
            writer.writerows(records)
        infl = [r["inflation_pct"] for r in records]
        print(
            f"Saved {len(records)} benchmark rows to {out_csv} | "
            f"mean inflation={mean(infl):.1f}% median={median(infl):.1f}% max={max(infl):.1f}%"
        )


if __name__ == "__main__":
    main()

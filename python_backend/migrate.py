"""Standalone CLI migration script for MS-DSP SQLite database.

Usage:
    python3 migrate.py
"""

from pathlib import Path
import json
import re

import config
import db


def _load_villages_from_ts() -> list[tuple]:
    """Load the 20 baseline Karnataka villages from src/data/villages.ts without hardcoding."""
    ts_path = Path(__file__).resolve().parent.parent / "src" / "data" / "villages.ts"
    if not ts_path.exists():
        return []
    text = ts_path.read_text(encoding="utf-8")
    blocks = re.findall(r"\{([^{}]*?id:\s*'V\d+'[^{}]*?)\}", text, flags=re.DOTALL)
    rows: list[tuple] = []
    for block in blocks:
        def _str(key: str) -> str:
            m = re.search(rf"{key}:\s*'([^']*)'", block)
            return m.group(1) if m else ""

        def _num(key: str) -> float:
            m = re.search(rf"{key}:\s*([0-9.]+)", block)
            return float(m.group(1)) if m else 0.0

        pop = int(_num("population"))
        acres = _num("irrigatedLandAcres")
        agri_inc = round(
            max(
                15.0,
                acres * config.ANNUAL_AGRI_INCOME_PER_ACRE_LAKHS
                + pop * config.ANNUAL_AGRI_INCOME_PER_CAPITA_LAKHS * 0.35,
            ),
            2,
        )
        rows.append(
            (
                _str("id"),
                _str("name"),
                _str("panchayat"),
                _str("district"),
                pop,
                _num("roadLengthKm"),
                _num("waterDeficitLiters"),
                int(_num("unelectrifiedHH")),
                _num("perishableLossPercent"),
                acres,
                agri_inc,
                _str("primaryDeprivationSector"),
            )
        )
    return rows


def main() -> None:
    """Execute schema migration and seed Village_Data from project directory."""
    db.run_migration()
    village_rows = _load_villages_from_ts()
    if village_rows:
        with db.get_connection() as conn:
            conn.executemany(
                """
                INSERT OR REPLACE INTO Village_Data (
                    id, name, panchayat, district, population, road_length_km,
                    water_deficit_liters, unelectrified_hh, perishable_loss_percent,
                    irrigated_land_acres, agricultural_income_lakhs, primary_deprivation_sector
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                village_rows,
            )
            conn.commit()
    print(f"Migration complete: {config.DB_PATH} ({len(village_rows)} villages seeded)")


if __name__ == "__main__":
    main()

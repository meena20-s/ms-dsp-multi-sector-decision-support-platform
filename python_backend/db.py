"""SQLite database helper and idempotent schema migration for MS-DSP.

Creates and migrates:
- Village_Data
- Simulation_History (with naive_sroi, adjusted_sroi, inflation_pct, overlap_count)
- Benefit_Variable
- Sector_Benefit_Map
- Overlap_Coefficient (default empty)
- Overlap_Log
"""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

import config


def get_connection(db_path: Path | str = config.DB_PATH) -> sqlite3.Connection:
    """Open a SQLite connection with Row factory and foreign-key enforcement."""
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def ensure_column(conn: sqlite3.Connection, table: str, column: str, definition: str) -> None:
    """Safely add a column during migration if it does not already exist."""
    existing = {row["name"] for row in conn.execute(f"PRAGMA table_info({table})").fetchall()}
    if column not in existing:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")


def run_migration(db_path: Path | str = config.DB_PATH) -> None:
    """Create all tables, migrate Simulation_History columns, and seed registries."""
    with get_connection(db_path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS Village_Data (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                panchayat TEXT NOT NULL,
                district TEXT NOT NULL,
                population INTEGER NOT NULL,
                road_length_km REAL NOT NULL,
                water_deficit_liters REAL NOT NULL,
                unelectrified_hh INTEGER NOT NULL,
                perishable_loss_percent REAL NOT NULL,
                irrigated_land_acres REAL NOT NULL,
                agricultural_income_lakhs REAL NOT NULL,
                primary_deprivation_sector TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS Simulation_History (
                sim_id TEXT PRIMARY KEY,
                village_id TEXT NOT NULL,
                village_name TEXT NOT NULL,
                sectors_json TEXT NOT NULL,
                horizon INTEGER NOT NULL DEFAULT 5,
                discount_rate REAL NOT NULL DEFAULT 0.035,
                mode TEXT NOT NULL DEFAULT 'cap_and_prorate',
                total_investment REAL NOT NULL,
                naive_sroi REAL NOT NULL DEFAULT 0,
                adjusted_sroi REAL NOT NULL DEFAULT 0,
                inflation_pct REAL NOT NULL DEFAULT 0,
                overlap_count INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS Benefit_Variable (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                unit TEXT NOT NULL,
                pool_formula TEXT NOT NULL,
                description TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS Sector_Benefit_Map (
                sector TEXT NOT NULL,
                variable TEXT NOT NULL,
                share REAL NOT NULL,
                claim_rule_ref TEXT NOT NULL,
                PRIMARY KEY (sector, variable),
                FOREIGN KEY (variable) REFERENCES Benefit_Variable(id)
            );

            CREATE TABLE IF NOT EXISTS Overlap_Coefficient (
                sector_a TEXT NOT NULL,
                sector_b TEXT NOT NULL,
                variable TEXT NOT NULL,
                coefficient REAL NOT NULL CHECK (coefficient >= 0 AND coefficient <= 1),
                PRIMARY KEY (sector_a, sector_b, variable),
                FOREIGN KEY (variable) REFERENCES Benefit_Variable(id)
            );

            CREATE TABLE IF NOT EXISTS Overlap_Log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sim_id TEXT NOT NULL,
                village_id TEXT NOT NULL,
                variable TEXT NOT NULL,
                sectors TEXT NOT NULL,
                claimed_total REAL NOT NULL,
                allowed_total REAL NOT NULL,
                removed REAL NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (sim_id) REFERENCES Simulation_History(sim_id)
            );
            """
        )

        # Ensure migration columns exist on legacy Simulation_History tables
        ensure_column(conn, "Simulation_History", "naive_sroi", "REAL NOT NULL DEFAULT 0")
        ensure_column(conn, "Simulation_History", "adjusted_sroi", "REAL NOT NULL DEFAULT 0")
        ensure_column(conn, "Simulation_History", "inflation_pct", "REAL NOT NULL DEFAULT 0")
        ensure_column(conn, "Simulation_History", "overlap_count", "INTEGER NOT NULL DEFAULT 0")

        # Seed Benefit_Variable and Sector_Benefit_Map idempotently
        conn.executemany(
            """
            INSERT OR REPLACE INTO Benefit_Variable (id, name, unit, pool_formula, description)
            VALUES (?, ?, ?, ?, ?)
            """,
            config.BENEFIT_VARIABLES_SEED,
        )
        conn.executemany(
            """
            INSERT OR REPLACE INTO Sector_Benefit_Map (sector, variable, share, claim_rule_ref)
            VALUES (?, ?, ?, ?)
            """,
            config.SECTOR_BENEFIT_MAP_SEED,
        )
        conn.commit()


def fetch_village(village_id: str, db_path: Path | str = config.DB_PATH) -> Optional[dict[str, Any]]:
    """Fetch a single village record from Village_Data."""
    with get_connection(db_path) as conn:
        row = conn.execute("SELECT * FROM Village_Data WHERE id = ?", (village_id,)).fetchone()
        return dict(row) if row else None


def fetch_all_villages(db_path: Path | str = config.DB_PATH) -> list[dict[str, Any]]:
    """Fetch all villages ordered by id."""
    with get_connection(db_path) as conn:
        rows = conn.execute("SELECT * FROM Village_Data ORDER BY id ASC").fetchall()
        return [dict(r) for r in rows]


def fetch_overlap_coefficients(db_path: Path | str = config.DB_PATH) -> list[dict[str, Any]]:
    """Fetch optional pairwise overlap coefficients (empty by default)."""
    with get_connection(db_path) as conn:
        rows = conn.execute("SELECT * FROM Overlap_Coefficient").fetchall()
        return [dict(r) for r in rows]


def log_bundle_simulation(
    sim_id: str,
    result: dict[str, Any],
    db_path: Path | str = config.DB_PATH,
) -> str:
    """Persist bundle run summary to Simulation_History and overlaps to Overlap_Log."""
    created_at = datetime.now(timezone.utc).isoformat()
    with get_connection(db_path) as conn:
        conn.execute(
            """
            INSERT INTO Simulation_History (
                sim_id, village_id, village_name, sectors_json, horizon,
                discount_rate, mode, total_investment, naive_sroi,
                adjusted_sroi, inflation_pct, overlap_count, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                sim_id,
                result["village_id"],
                result["village_name"],
                json.dumps([{"name": s["sector"], "investment": s["investment"]} for s in result["per_sector"]]),
                result["horizon"],
                result["discount_rate"],
                result["mode"],
                result["bundle"]["total_investment"],
                result["bundle"]["naive_sroi"],
                result["bundle"]["adjusted_sroi"],
                result["bundle"]["inflation_pct"],
                len(result["overlaps"]),
                created_at,
            ),
        )
        for ov in result["overlaps"]:
            conn.execute(
                """
                INSERT INTO Overlap_Log (
                    sim_id, village_id, variable, sectors, claimed_total,
                    allowed_total, removed, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    sim_id,
                    result["village_id"],
                    ov["variable"],
                    json.dumps(ov["sectors"]),
                    ov["claimed"],
                    ov["allowed"],
                    ov["removed"],
                    created_at,
                ),
            )
        conn.commit()
    return created_at


def fetch_overlap_logs(sim_id: str, db_path: Path | str = config.DB_PATH) -> list[dict[str, Any]]:
    """Return stored Overlap_Log rows for a simulation ID."""
    with get_connection(db_path) as conn:
        rows = conn.execute(
            "SELECT * FROM Overlap_Log WHERE sim_id = ? ORDER BY removed DESC, id ASC",
            (sim_id,),
        ).fetchall()
        output: list[dict[str, Any]] = []
        for r in rows:
            item = dict(r)
            item["sectors"] = json.loads(item["sectors"])
            output.append(item)
        return output

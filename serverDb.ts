/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { villages, type Village } from './src/data/villages.ts';
import {
  BENEFIT_VARIABLE_REGISTRY,
  SECTOR_BENEFIT_MAP,
  DEFAULT_OVERLAP_COEFFICIENTS,
  estimateVillageAgriIncome,
  type BundleSimulationResult,
} from './src/utils/doubleBenefitEngine.ts';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'msdsp.sqlite');

let dbInstance: DatabaseSync | null = null;

export interface StoredOverlapLog {
  id: number;
  sim_id: string;
  village_id: string;
  variable: string;
  sectors: string[];
  claimed_total: number;
  allowed_total: number;
  removed: number;
  created_at: string;
}

export interface StoredSimulationRow {
  sim_id: string;
  village_id: string;
  village_name: string;
  sectors_json: string;
  horizon: number;
  discount_rate: number;
  mode: string;
  total_investment: number;
  naive_sroi: number;
  adjusted_sroi: number;
  inflation_pct: number;
  overlap_count: number;
  created_at: string;
}

function openDatabase(): DatabaseSync {
  const candidates = [DB_PATH, path.join(os.tmpdir(), 'msdsp.sqlite'), ':memory:'];
  let lastErr: unknown;
  for (const target of candidates) {
    try {
      if (target !== ':memory:') {
        fs.mkdirSync(path.dirname(target), { recursive: true });
      }
      const db = new DatabaseSync(target);
      if (target !== ':memory:') {
        db.exec('PRAGMA journal_mode = WAL;');
      }
      db.exec('PRAGMA foreign_keys = ON;');
      return db;
    } catch (err) {
      lastErr = err;
      console.warn(`SQLite path ${target} unavailable, trying fallback:`, err);
    }
  }
  throw lastErr;
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const db = openDatabase();

  // Core MS-DSP tables + Double-Benefit Detection migration schema
  db.exec(`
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

    CREATE TABLE IF NOT EXISTS Simulation_History (
      sim_id TEXT PRIMARY KEY,
      village_id TEXT NOT NULL,
      village_name TEXT NOT NULL,
      sectors_json TEXT NOT NULL,
      horizon INTEGER NOT NULL,
      discount_rate REAL NOT NULL,
      mode TEXT NOT NULL,
      total_investment REAL NOT NULL,
      naive_sroi REAL NOT NULL,
      adjusted_sroi REAL NOT NULL,
      inflation_pct REAL NOT NULL,
      overlap_count INTEGER NOT NULL,
      created_at TEXT NOT NULL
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
  `);

  // Seed Village_Data idempotently
  const upsertVillage = db.prepare(`
    INSERT OR REPLACE INTO Village_Data (
      id, name, panchayat, district, population, road_length_km,
      water_deficit_liters, unelectrified_hh, perishable_loss_percent,
      irrigated_land_acres, agricultural_income_lakhs, primary_deprivation_sector
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const v of villages) {
    upsertVillage.run(
      v.id,
      v.name,
      v.panchayat,
      v.district,
      v.population,
      v.roadLengthKm,
      v.waterDeficitLiters,
      v.unelectrifiedHH,
      v.perishableLossPercent,
      v.irrigatedLandAcres,
      estimateVillageAgriIncome(v),
      v.primaryDeprivationSector
    );
  }

  // Seed Benefit_Variable registry
  const upsertVar = db.prepare(`
    INSERT OR REPLACE INTO Benefit_Variable (id, name, unit, pool_formula, description)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const bv of BENEFIT_VARIABLE_REGISTRY) {
    upsertVar.run(bv.id, bv.name, bv.unit, bv.poolFormula, `${bv.description} ${bv.todoNote}`);
  }

  // Seed Sector_Benefit_Map
  const upsertMap = db.prepare(`
    INSERT OR REPLACE INTO Sector_Benefit_Map (sector, variable, share, claim_rule_ref)
    VALUES (?, ?, ?, ?)
  `);
  for (const m of SECTOR_BENEFIT_MAP) {
    upsertMap.run(m.sector, m.variable, m.share, m.claimRuleRef);
  }

  // Seed Overlap_Coefficient (default empty per specification)
  const upsertCoeff = db.prepare(`
    INSERT OR IGNORE INTO Overlap_Coefficient (sector_a, sector_b, variable, coefficient)
    VALUES (?, ?, ?, ?)
  `);
  for (const c of DEFAULT_OVERLAP_COEFFICIENTS) {
    upsertCoeff.run(c.sectorA, c.sectorB, c.variable, c.coefficient);
  }

  dbInstance = db;
  return db;
}

export function getAllVillagesFromDb(): Village[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM Village_Data ORDER BY id ASC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    panchayat: String(r.panchayat),
    district: String(r.district),
    population: Number(r.population),
    roadLengthKm: Number(r.road_length_km),
    waterDeficitLiters: Number(r.water_deficit_liters),
    unelectrifiedHH: Number(r.unelectrified_hh),
    perishableLossPercent: Number(r.perishable_loss_percent),
    irrigatedLandAcres: Number(r.irrigated_land_acres),
    primaryDeprivationSector: String(r.primary_deprivation_sector),
  }));
}

export function getVillageByIdFromDb(id: string): Village | null {
  const db = getDb();
  const r = db.prepare('SELECT * FROM Village_Data WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!r) return null;
  return {
    id: String(r.id),
    name: String(r.name),
    panchayat: String(r.panchayat),
    district: String(r.district),
    population: Number(r.population),
    roadLengthKm: Number(r.road_length_km),
    waterDeficitLiters: Number(r.water_deficit_liters),
    unelectrifiedHH: Number(r.unelectrified_hh),
    perishableLossPercent: Number(r.perishable_loss_percent),
    irrigatedLandAcres: Number(r.irrigated_land_acres),
    primaryDeprivationSector: String(r.primary_deprivation_sector),
  };
}

export function getBenefitRegistryFromDb() {
  const db = getDb();
  const variables = db.prepare('SELECT * FROM Benefit_Variable ORDER BY id ASC').all();
  const mappings = db.prepare('SELECT * FROM Sector_Benefit_Map ORDER BY sector, variable').all();
  const coefficients = db.prepare('SELECT * FROM Overlap_Coefficient ORDER BY variable, sector_a').all();
  return { variables, mappings, coefficients };
}

export function logBundleSimulation(result: BundleSimulationResult): { simId: string; createdAt: string } {
  const db = getDb();
  const simId = `bundle-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO Simulation_History (
      sim_id, village_id, village_name, sectors_json, horizon, discount_rate,
      mode, total_investment, naive_sroi, adjusted_sroi, inflation_pct,
      overlap_count, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    simId,
    result.villageId,
    result.villageName,
    JSON.stringify(result.perSector.map((s) => ({ name: s.sector, investment: s.investment }))),
    result.horizon,
    result.discountRate,
    result.mode,
    result.bundle.totalInvestment,
    result.bundle.naiveSroi,
    result.bundle.adjustedSroi,
    result.bundle.inflationPct,
    result.overlaps.length,
    createdAt
  );

  const insertOverlap = db.prepare(`
    INSERT INTO Overlap_Log (
      sim_id, village_id, variable, sectors, claimed_total, allowed_total, removed, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const ov of result.overlaps) {
    insertOverlap.run(
      simId,
      result.villageId,
      ov.variable,
      JSON.stringify(ov.sectors),
      ov.claimed,
      ov.allowed,
      ov.removed,
      createdAt
    );
  }

  return { simId, createdAt };
}

export function getOverlapsBySimId(simId: string): StoredOverlapLog[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM Overlap_Log WHERE sim_id = ? ORDER BY removed DESC, id ASC')
    .all(simId) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    sim_id: String(r.sim_id),
    village_id: String(r.village_id),
    variable: String(r.variable),
    sectors: JSON.parse(String(r.sectors)) as string[],
    claimed_total: Number(r.claimed_total),
    allowed_total: Number(r.allowed_total),
    removed: Number(r.removed),
    created_at: String(r.created_at),
  }));
}

export function getRecentBundleSimulations(limit: number = 25): StoredSimulationRow[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM Simulation_History ORDER BY created_at DESC LIMIT ?')
    .all(limit) as unknown as StoredSimulationRow[];
}

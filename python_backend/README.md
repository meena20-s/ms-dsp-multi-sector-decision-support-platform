# MS-DSP Python/Flask Backend — Cross-Sector Double-Benefit Detection

Offline-ready Python 3 backend implementing village-level budget simulation, SROI forecasting, cross-sector double-benefit detection, SQLite audit logging, benchmark CSV export, and automated PDF reporting.

## Modules
- `config.py`: Discount rate, horizon, correction mode (`cap_and_prorate` / `coefficient_matrix`), benefit-variable registry seed, and placeholder pool constants (marked `TODO: replace with literature-based value and cite`).
- `db.py` & `migrate.py`: SQLite schema creation/migration (`Village_Data`, `Benefit_Variable`, `Sector_Benefit_Map`, `Overlap_Coefficient`, `Simulation_History`, `Overlap_Log`).
- `sroi_engine.py`: Deterministic single-sector SROI functions across all five sectors (Rural Roads, Drinking Water, Micro-Irrigation, Solar Microgrids, Cold Storage).
- `benefit_tagger.py`: Wraps each sector function and returns tagged yearly streams `{variable, yearly_stream[1..T]}`.
- `overlap_detector.py`: Groups tagged components by benefit variable using Pandas and flags any variable claimed by 2 or more sectors.
- `attribution_corrector.py`: Mode A (cap-and-prorate) and Mode B (pairwise coefficient matrix + pool cap), keeping non-overlapping variables and negative benefits intact.
- `bundle_sroi_engine.py`: Orchestrates tagger → detector → corrector → PV discounting, computing naive SROI, adjusted SROI, and `inflation_pct = naive/adjusted - 1`.
- `pdf_report.py`: Automated PDF report generator (ReportLab) with overlap summary table and assumptions note.
- `app.py`: Flask REST API (`/api/villages`, `/api/simulate-bundle`, `/api/overlaps/<sim_id>`, `/api/report/pdf`).
- `benchmark.py`: Runs all villages × all 2–5 sector combinations and saves `results/benchmark.csv`.

## Setup & Tests
```bash
cd python_backend
pip install -r requirements.txt
python3 migrate.py
python3 -m unittest discover -s tests -v
python3 benchmark.py
python3 app.py
```

## Data Flow (Mermaid)
```mermaid
flowchart LR
  S[5 Sector SROI Functions] --> T[benefit_tagger.py]
  T --> D[overlap_detector.py]
  D --> C[attribution_corrector.py<br/>Mode A: Cap & Prorate<br/>Mode B: Coefficient Matrix]
  C --> B[bundle_sroi_engine.py<br/>PV Discounting & Inflation %]
  B --> DB[(SQLite<br/>Simulation_History & Overlap_Log)]
  B --> UI[Chart.js Web Dashboard]
  B --> PDF[Automated PDF Report]
```

## One-Page Technical Note (Algorithm & Worked Example)
**Problem.** When multiple rural infrastructure investments (such as roads, micro-irrigation, and cold storage) are evaluated together for the same village, each sector model counts improvements to the same underlying outcome (e.g., agricultural income gain). Simply adding sector benefits double-counts shared gains and inflates combined SROI.

**Algorithm Steps.**
1. *Tagging.* Each sector's present value is decomposed into labeled annual benefit streams `{sector, variable, yearly_stream[1..T]}` using the sector-to-variable map in SQLite.
2. *Overlap Detection.* Tagged streams across selected sectors are grouped by `variable`. Any variable claimed by two or more distinct sectors is flagged as an overlap.
3. *Pool Capping & Correction.*
   - **Mode A (Cap-and-Prorate, default):** For each overlapping variable and year, `allowed = min(sum_of_positive_claims, village_pool)`. Each positive claim is scaled by `allowed / sum_of_positive_claims`.
   - **Mode B (Coefficient Matrix):** Pairwise overlap coefficients reduce secondary claims first, then the total positive sum is capped at `village_pool`.
   - Non-overlapping variables pass through untouched, negative benefits are never capped, and zero pools or zero claims safely avoid division errors.
4. *Discounting & Reporting.* Corrected streams are discounted back to present value over horizon `T` at social discount rate `r`. Both naive and adjusted SROI are returned side-by-side alongside `inflation_pct = (naive / adjusted - 1) × 100%`, and every run is audited in `Simulation_History` and `Overlap_Log`.

**Worked Example (Rs lakh/year).**
- Village ceiling (`agri_income_gain` pool): `6.0`
- Claims: Rural Roads `3.0`, Micro-Irrigation `4.0`, Cold Storage `2.5` → Total = `9.5 > 6.0`
- Mode A scale factor: `6.0 / 9.5 = 0.6316`
- Adjusted claims: Rural Roads `1.895`, Micro-Irrigation `2.526`, Cold Storage `1.579` → Total = `6.0`
- Inflation removed on this variable: `(9.5 / 6.0 - 1) × 100% = 58.3%`
- Unshared variable (`health_cost_saved` from Drinking Water = `2.2`): unchanged.

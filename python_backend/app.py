"""Flask REST API for the MS-DSP Python backend.

Run locally:
    cd python_backend
    pip install -r requirements.txt
    python3 migrate.py
    python3 app.py
"""

from __future__ import annotations

import uuid

from flask import Flask, Response, jsonify, request

import config
import db
from bundle_sroi_engine import run_bundle_simulation
from pdf_report import generate_bundle_pdf

app = Flask(__name__)
db.run_migration()


@app.get("/api/villages")
def list_villages():
    """Return all villages from SQLite Village_Data."""
    return jsonify({"villages": db.fetch_all_villages()})


@app.post("/api/simulate-bundle")
def simulate_bundle():
    """Evaluate a multi-sector bundle with cross-sector double-benefit detection."""
    payload = request.get_json(silent=True) or {}
    village_id = payload.get("village_id")
    sectors = payload.get("sectors") or []
    horizon = int(payload.get("horizon", config.DEFAULT_HORIZON))
    discount_rate = float(payload.get("discount_rate", config.DEFAULT_DISCOUNT_RATE))
    mode = str(payload.get("mode", config.DEFAULT_CORRECTION_MODE))

    if not village_id:
        return jsonify({"error": "village_id is required"}), 400
    village = db.fetch_village(str(village_id))
    if not village:
        return jsonify({"error": f"Village not found: {village_id}"}), 404
    if not isinstance(sectors, list) or not sectors:
        return jsonify({"error": "sectors must be a non-empty list"}), 400

    coeffs = db.fetch_overlap_coefficients()
    result = run_bundle_simulation(
        village=village,
        sectors=sectors,
        horizon=horizon,
        discount_rate=discount_rate,
        mode=mode,
        coefficients=coeffs,
    )
    sim_id = f"py-{uuid.uuid4().hex[:10]}"
    created_at = db.log_bundle_simulation(sim_id, result)
    return jsonify({**result, "sim_id": sim_id, "created_at": created_at})


@app.get("/api/overlaps/<sim_id>")
def get_overlaps(sim_id: str):
    """Return stored Overlap_Log rows for a given simulation ID."""
    return jsonify({"sim_id": sim_id, "overlaps": db.fetch_overlap_logs(sim_id)})


@app.post("/api/report/pdf")
def export_bundle_pdf():
    """Generate and stream an automated PDF report for a bundle simulation."""
    payload = request.get_json(silent=True) or {}
    sim_id = str(payload.get("sim_id", "preview"))
    try:
        pdf_bytes = generate_bundle_pdf(payload, sim_id)
    except RuntimeError as exc:
        return jsonify({"error": str(exc)}), 501
    return Response(
        pdf_bytes,
        mimetype="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="msdsp_bundle_{sim_id}.pdf"'},
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)

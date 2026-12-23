"""Automated PDF report generator for MS-DSP bundle simulations (ReportLab)."""

from __future__ import annotations

from io import BytesIO
from typing import Any

try:
    from reportlab.lib import colors  # type: ignore
    from reportlab.lib.pagesizes import A4  # type: ignore
    from reportlab.lib.styles import getSampleStyleSheet  # type: ignore
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle  # type: ignore
except ImportError:  # pragma: no cover
    SimpleDocTemplate = None  # type: ignore


def generate_bundle_pdf(result: dict[str, Any], sim_id: str) -> bytes:
    """Build a PDF report containing overlap summary table, SROI comparison, and assumptions line."""
    if SimpleDocTemplate is None:
        raise RuntimeError("ReportLab is not installed. Run: pip install reportlab")

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    styles = getSampleStyleSheet()
    elements = [
        Paragraph(f"MS-DSP Bundle SROI Report - {result['village_name']}", styles["Title"]),
        Paragraph(f"Simulation ID: {sim_id}", styles["Normal"]),
        Spacer(1, 12),
        Paragraph(
            f"Bundle Naive SROI: {result['bundle']['naive_sroi']:.2f}:1 | "
            f"Adjusted SROI: {result['bundle']['adjusted_sroi']:.2f}:1 | "
            f"Inflation Removed: {result['bundle']['inflation_pct']:.1f}%",
            styles["Heading3"],
        ),
        Spacer(1, 10),
    ]

    sector_rows = [["Sector", "Investment (Rs L)", "Naive SROI", "Adjusted SROI"]]
    for s in result["per_sector"]:
        sector_rows.append(
            [s["sector"], f"{s['investment']:.1f}", f"{s['naive_sroi']:.2f}:1", f"{s['adjusted_sroi']:.2f}:1"]
        )
    sec_table = Table(sector_rows, repeatRows=1)
    sec_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1a3a5a")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
            ]
        )
    )
    elements.extend([Paragraph("Sector Before/After SROI Comparison", styles["Heading2"]), sec_table, Spacer(1, 14)])

    ov_rows = [["Variable", "Sectors", "Claimed (Rs L)", "Allowed (Rs L)", "Removed (Rs L)"]]
    for ov in result["overlaps"]:
        ov_rows.append(
            [
                ov["variable"],
                ", ".join(ov["sectors"]),
                f"{ov['claimed']:.2f}",
                f"{ov['allowed']:.2f}",
                f"{ov['removed']:.2f}",
            ]
        )
    if len(ov_rows) == 1:
        ov_rows.append(["None", "-", "0.00", "0.00", "0.00"])
    ov_table = Table(ov_rows, repeatRows=1)
    ov_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#800000")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("ALIGN", (2, 1), (-1, -1), "RIGHT"),
            ]
        )
    )
    elements.extend([Paragraph("Overlap Summary Table", styles["Heading2"]), ov_table, Spacer(1, 16)])

    mode_label = (
        "Mode A (Cap-and-Prorate)"
        if result["mode"] == "cap_and_prorate"
        else "Mode B (Pairwise Coefficient Matrix with Pool Cap)"
    )
    elements.append(
        Paragraph(
            f"Correction mode: {mode_label} | Horizon: {result['horizon']} yrs | "
            f"Discount rate: {result['discount_rate'] * 100:.1f}% | "
            "Assumptions: Village pools use config placeholders marked TODO for literature calibration.",
            styles["Italic"],
        )
    )

    doc.build(elements)
    return buffer.getvalue()

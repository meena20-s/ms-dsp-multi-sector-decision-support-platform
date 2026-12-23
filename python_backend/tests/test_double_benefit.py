"""Unit tests for Cross-Sector Double-Benefit Detection.

Run from python_backend/:
    python3 -m unittest discover -s tests -v
"""

from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from attribution_corrector import correct_attributions
from benefit_tagger import TaggedBenefit, discount_factors
from bundle_sroi_engine import run_bundle_simulation
import db
from overlap_detector import detect_overlaps
from sroi_engine import simulate_rural_roads


SAMPLE_VILLAGE = {
    "id": "V001",
    "name": "Sample GP",
    "panchayat": "Sample GP",
    "district": "TestDistrict",
    "population": 3200,
    "road_length_km": 2.5,
    "water_deficit_liters": 15000,
    "unelectrified_hh": 45,
    "perishable_loss_percent": 28,
    "irrigated_land_acres": 120,
    "agricultural_income_lakhs": 52.0,
    "primary_deprivation_sector": "Rural Roads",
}


class TestDoubleBenefitDetection(unittest.TestCase):
    def test_worked_example_mode_a(self) -> None:
        """pool=6.0; roads=3.0, irrigation=4.0, cold=2.5 (sum=9.5) -> scale 0.6316, inflation 58.3%."""
        components = [
            TaggedBenefit("Rural Roads", "agri_income_gain", [3.0]),
            TaggedBenefit("Micro-Irrigation", "agri_income_gain", [4.0]),
            TaggedBenefit("Cold Storage", "agri_income_gain", [2.5]),
            TaggedBenefit("Drinking Water", "health_cost_saved", [2.2]),
        ]
        overlaps = detect_overlaps(components)
        self.assertIn("agri_income_gain", overlaps)
        self.assertNotIn("health_cost_saved", overlaps)

        _, summaries = correct_attributions(
            components,
            pools={"agri_income_gain": 6.0, "health_cost_saved": 5.0},
            horizon=1,
            mode="cap_and_prorate",
        )
        agri = summaries["agri_income_gain"]
        self.assertAlmostEqual(sum(agri["yearly_claimed"]), 9.5, places=3)
        self.assertAlmostEqual(sum(agri["yearly_allowed"]), 6.0, places=3)
        self.assertAlmostEqual(agri["by_sector"]["Rural Roads"]["allowed"][0], 1.895, places=3)
        self.assertAlmostEqual(agri["by_sector"]["Micro-Irrigation"]["allowed"][0], 2.526, places=3)
        self.assertAlmostEqual(agri["by_sector"]["Cold Storage"]["allowed"][0], 1.579, places=3)
        inflation_pct = ((9.5 / 6.0) - 1.0) * 100.0
        self.assertAlmostEqual(inflation_pct, 58.3, places=1)

        # Drinking water benefit must remain untouched
        water = summaries["health_cost_saved"]
        self.assertAlmostEqual(water["by_sector"]["Drinking Water"]["allowed"][0], 2.2, places=3)

    def test_mode_b_coefficients_respected_and_capped(self) -> None:
        components = [
            TaggedBenefit("Rural Roads", "agri_income_gain", [4.0]),
            TaggedBenefit("Cold Storage", "agri_income_gain", [4.0]),
        ]
        coeffs = [
            {
                "sector_a": "Rural Roads",
                "sector_b": "Cold Storage",
                "variable": "agri_income_gain",
                "coefficient": 0.8,
            }
        ]
        _, summaries = correct_attributions(
            components,
            pools={"agri_income_gain": 5.0},
            horizon=1,
            mode="coefficient_matrix",
            coefficients=coeffs,
        )
        self.assertLessEqual(summaries["agri_income_gain"]["yearly_allowed"][0], 5.0 + 1e-6)

    def test_zero_pool_and_negative_benefits(self) -> None:
        components = [
            TaggedBenefit("Rural Roads", "agri_income_gain", [5.0]),
            TaggedBenefit("Cold Storage", "agri_income_gain", [-1.5]),
        ]
        _, summaries = correct_attributions(
            components,
            pools={"agri_income_gain": 0.0},
            horizon=1,
            mode="cap_and_prorate",
        )
        agri = summaries["agri_income_gain"]
        self.assertAlmostEqual(agri["by_sector"]["Rural Roads"]["allowed"][0], 0.0, places=4)
        self.assertAlmostEqual(agri["by_sector"]["Cold Storage"]["allowed"][0], -1.5, places=4)

    def test_single_sector_regression_exact(self) -> None:
        legacy = simulate_rural_roads(SAMPLE_VILLAGE, 40.0)
        bundle = run_bundle_simulation(
            SAMPLE_VILLAGE,
            [{"name": "Rural Roads", "investment": 40.0}],
            horizon=5,
            discount_rate=0.035,
        )
        self.assertEqual(bundle["bundle"]["naive_sroi"], legacy["sroi_ratio"])
        self.assertEqual(bundle["bundle"]["adjusted_sroi"], legacy["sroi_ratio"])
        self.assertEqual(len(bundle["overlaps"]), 0)
        self.assertIn("SINGLE_SECTOR_REGRESSION_EXACT", bundle["flags"])

    def test_discount_factors(self) -> None:
        factors = discount_factors(3, 0.1)
        self.assertAlmostEqual(factors[0], 1 / 1.1, places=5)
        self.assertAlmostEqual(factors[1], 1 / 1.21, places=5)
        self.assertAlmostEqual(factors[2], 1 / 1.331, places=5)

    def test_two_vs_five_sectors_and_sqlite_log(self) -> None:
        two_res = run_bundle_simulation(
            SAMPLE_VILLAGE,
            [
                {"name": "Rural Roads", "investment": 30},
                {"name": "Drinking Water", "investment": 30},
            ],
        )
        five_res = run_bundle_simulation(
            SAMPLE_VILLAGE,
            [
                {"name": "Rural Roads", "investment": 30},
                {"name": "Drinking Water", "investment": 30},
                {"name": "Micro-Irrigation", "investment": 30},
                {"name": "Solar Microgrids", "investment": 30},
                {"name": "Cold Storage", "investment": 30},
            ],
        )
        self.assertGreaterEqual(len(five_res["overlaps"]), len(two_res["overlaps"]))

        with tempfile.TemporaryDirectory() as tmp:
            db_file = Path(tmp) / "test.sqlite"
            db.run_migration(db_file)
            db.log_bundle_simulation("sim-test-1", five_res, db_file)
            rows = db.fetch_overlap_logs("sim-test-1", db_file)
            self.assertEqual(len(rows), len(five_res["overlaps"]))


if __name__ == "__main__":
    unittest.main()

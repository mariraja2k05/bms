import unittest

from backend.services.ai_engine import (
    build_maintenance_risk_model,
    download_public_energy_dataset,
    train_energy_model,
)


class DatasetModelTests(unittest.TestCase):
    def test_energy_model_uses_public_dataset(self):
        df = download_public_energy_dataset()
        self.assertIn("Appliances", df.columns)
        self.assertGreater(len(df), 500)

        result = train_energy_model(df)
        self.assertIn("predicted_energy_kwh", result)
        self.assertIn("anomaly_count", result)
        self.assertGreater(result["predicted_energy_kwh"], 0)

    def test_maintenance_risk_model_returns_probabilities(self):
        result = build_maintenance_risk_model()
        self.assertIn("risk_score", result)
        self.assertIn("risk_label", result)
        self.assertGreaterEqual(result["risk_score"], 0)
        self.assertLessEqual(result["risk_score"], 1)


if __name__ == "__main__":
    unittest.main()

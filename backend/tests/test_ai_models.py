from backend.services.ai_engine import predict_maintenance_from_reference, train_reference_models


def test_train_reference_models_returns_real_model_details():
    result = train_reference_models()

    assert "datasets" in result
    assert len(result["datasets"]) >= 1
    assert "maintenance" in result
    assert result["maintenance"]["model_type"] == "LinearRegression"


def test_predict_maintenance_from_reference_works():
    prediction = predict_maintenance_from_reference([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.1])

    assert "predicted_health_score" in prediction
    assert "risk_label" in prediction
    assert 0 <= prediction["predicted_health_score"] <= 100

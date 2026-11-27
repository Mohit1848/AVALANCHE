import io
import json
from fastapi.testclient import TestClient
from api.main import app
from api.routes import weather


def test_weather_returns_provider_data_without_key(monkeypatch):
    weather._cache.clear()
    monkeypatch.setenv("WEATHERAPI_KEY", "secret-test-key")
    payload = {"location": {"name": "Test", "lat": 30, "lon": 78}, "current": {"temp_c": -4, "last_updated_epoch": 1700000000, "condition": {"text": "Snow"}}}
    monkeypatch.setattr(weather, "urlopen", lambda *a, **k: io.BytesIO(json.dumps(payload).encode()))
    response = TestClient(app).get('/weather/current', params={"latitude": 30, "longitude": 78})
    assert response.status_code == 200
    assert response.json()["temperature_c"] == -4
    assert "secret-test-key" not in response.text


def test_weather_handles_provider_failure(monkeypatch):
    weather._cache.clear()
    monkeypatch.setenv("WEATHERAPI_KEY", "secret-test-key")
    def fail(*args, **kwargs):
        raise OSError("secret-test-key")
    monkeypatch.setattr(weather, "urlopen", fail)
    response = TestClient(app).get('/weather/current', params={"latitude": 30, "longitude": 78})
    assert response.status_code == 502
    assert "secret-test-key" not in response.text


def test_weather_rejects_invalid_coordinates():
    response = TestClient(app).get('/weather/current', params={"latitude": 91, "longitude": 78})
    assert response.status_code == 422

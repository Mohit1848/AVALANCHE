"""WeatherAPI current conditions, kept separate from prediction inputs."""
import json
import os
import time
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/weather", tags=["Weather"])
_cache = {}


def _api_key():
    key = os.environ.get("WEATHERAPI_KEY")
    if key:
        return key.strip()
    path = Path(__file__).resolve().parents[2] / ".env"
    if path.is_file():
        for line in path.read_text(encoding="utf-8").splitlines():
            name, separator, value = line.partition("=")
            if separator and name.strip() == "WEATHERAPI_KEY":
                return value.strip().strip('"\'')
    return None


@router.get("/current")
def current_weather(latitude: float = Query(..., ge=-90, le=90), longitude: float = Query(..., ge=-180, le=180)):
    key = _api_key()
    if not key:
        raise HTTPException(503, "Weather service is not configured.")
    cache_key = (round(latitude, 4), round(longitude, 4))
    cached = _cache.get(cache_key)
    if cached and time.monotonic() - cached[0] < 600:
        return cached[1]
    query = urlencode({"key": key, "q": f"{latitude},{longitude}", "aqi": "no"})
    try:
        with urlopen("https://api.weatherapi.com/v1/current.json?" + query, timeout=8) as response:
            data = json.load(response)
        current, location = data["current"], data["location"]
        result = {"source": "WeatherAPI.com", "location": location.get("name"),
                  "latitude": location.get("lat"), "longitude": location.get("lon"),
                  "updated_epoch": current.get("last_updated_epoch"),
                  "temperature_c": current.get("temp_c"), "wind_kph": current.get("wind_kph"),
                  "wind_direction": current.get("wind_dir"), "gust_kph": current.get("gust_kph"),
                  "humidity": current.get("humidity"), "pressure_mb": current.get("pressure_mb"),
                  "condition": current.get("condition", {}).get("text")}
    except Exception:
        raise HTTPException(502, "Weather provider unavailable. Try again later.") from None
    if len(_cache) >= 256:
        _cache.clear()
    _cache[cache_key] = (time.monotonic(), result)
    return result

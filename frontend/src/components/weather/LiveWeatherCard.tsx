import { useEffect, useState } from 'react';

type Weather = { source: string; location: string | null; latitude: number; longitude: number; updated_epoch: number | null; temperature_c: number | null; wind_kph: number | null; wind_direction: string | null; gust_kph: number | null; humidity: number | null; pressure_mb: number | null; condition: string | null };
const base = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001';

export function LiveWeatherCard({ latitude, longitude }: { latitude: number; longitude: number }) {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [status, setStatus] = useState('Loading weather…');
  useEffect(() => {
    const controller = new AbortController();
    setWeather(null);
    setStatus('Loading weather…');
    fetch(`${base}/weather/current?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((data: Weather) => { setWeather(data); setStatus(''); })
      .catch(() => { if (!controller.signal.aborted) setStatus('Weather unavailable. Check the backend and try again.'); });
    return () => controller.abort();
  }, [latitude, longitude]);
  const value = (n: number | null, unit: string) => n == null ? '—' : `${n} ${unit}`;
  return <section className="panel p-3.5 bg-slate-900/95 border border-slate-800 rounded-xl text-xs space-y-2" aria-label="Current weather">
    <h2 className="font-bold text-cyan-400">CURRENT WEATHER · WEATHERAPI</h2>
    {status && <p className="text-slate-400" role="status">{status}</p>}
    {weather && <>
      <p className="text-slate-300">{weather.location || 'Selected area'} · {weather.condition || 'Conditions unavailable'}</p>
      <p>Temperature: {value(weather.temperature_c, '°C')} · Humidity: {value(weather.humidity, '%')}</p>
      <p>Wind: {value(weather.wind_kph, 'km/h')} {weather.wind_direction || ''} · Gust: {value(weather.gust_kph, 'km/h')}</p>
      <p>Pressure: {value(weather.pressure_mb, 'hPa')}</p>
      <p className="text-slate-400">Provider update: {weather.updated_epoch ? new Date(weather.updated_epoch * 1000).toLocaleString() : 'Unknown'}. Provider coordinates: {weather.latitude}, {weather.longitude}.</p>
      <p className="text-slate-400">Provider estimate; conditions can differ at the selected slope. Not used in the risk prediction.</p>
    </>}
  </section>;
}

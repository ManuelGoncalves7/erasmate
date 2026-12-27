/* Weather in the host city, now and for the next days, from Open-Meteo (free, no key). Only the coordinates of the city are sent. */
import { COORDS } from '../data/coordinates.js';

const MAX_AGE_MS = 30 * 60 * 1000;
const cache = {};

/* Groups of WMO weather codes, up to and including the given code. */
const CONDITIONS = [
  [0, 'clear sky'],
  [2, 'partly cloudy'],
  [3, 'cloudy'],
  [48, 'fog'],
  [57, 'drizzle'],
  [67, 'rain'],
  [77, 'snow'],
  [82, 'showers'],
  [86, 'snow showers'],
  [99, 'thunderstorm'],
];
export const conditionFor = code => CONDITIONS.find(([max]) => code <= max)?.[1] ?? '';

/* Returns { now: { temp, text }, days: [{ date, max, min, text }] },
   or null when the city is unknown or there is no connection. */
export function weatherIn(city) {
  const saved = cache[city];
  if (saved && Date.now() - saved.at < MAX_AGE_MS) return saved.answer;
  // The request itself is saved, so drawing the page twice asks only once. A failed one is tried again later.
  const answer = request(city).catch(() => {
    delete cache[city];
    return null;
  });
  cache[city] = { at: Date.now(), answer };
  return answer;
}

async function request(city) {
  const place = COORDS[city];
  if (!place) return null;
  const query = new URLSearchParams({
    latitude: place[0],
    longitude: place[1],
    current: 'temperature_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    forecast_days: 4,
    timezone: 'auto',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`weather: ${res.status}`);
  return readWeather(await res.json());
}

export function readWeather({ current, daily }) {
  return {
    now: { temp: Math.round(current.temperature_2m), text: conditionFor(current.weather_code) },
    days: daily.time.map((date, i) => ({
      date,
      max: Math.round(daily.temperature_2m_max[i]),
      min: Math.round(daily.temperature_2m_min[i]),
      text: conditionFor(daily.weather_code[i]),
    })),
  };
}

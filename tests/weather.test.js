import { expect, it, vi } from 'vitest';
import { weatherIn } from '../src/services/weather.js';

const ANSWER = {
  current: { temperature_2m: 12.6, weather_code: 0 },
  daily: { time: ['2026-10-06'], weather_code: [0], temperature_2m_max: [15], temperature_2m_min: [8] },
};

it('returns nothing without a connection, and asks again later', async () => {
  expect(await weatherIn('Porto')).toBeNull();
  const fetch = vi.fn(async () => ({ ok: true, json: async () => ANSWER }));
  vi.stubGlobal('fetch', fetch);
  const [a, b] = await Promise.all([weatherIn('Porto'), weatherIn('Porto')]);
  expect(a.now).toEqual({ temp: 13, text: 'clear sky' });
  expect(b).toBe(a);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('does not ask about unknown cities', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  expect(await weatherIn('Atlantis')).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

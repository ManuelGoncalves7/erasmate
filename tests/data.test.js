import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CITIES } from '../src/data/cities.js';
import { PLACES } from '../src/data/places.js';
import { DESTS } from '../src/data/destinations.js';
import { EVENTS } from '../src/data/events.js';
import { PLAN_INTERESTS } from '../src/data/options.js';
import { PHOTO_CREDITS } from '../src/data/photo-credits.js';
import { PHOTOS } from '../src/data/photos.js';
import { STUDENTS } from '../src/data/students.js';
import { conditionFor, readWeather } from '../src/services/weather.js';

const isHttps = url => new URL(url).protocol === 'https:';

describe('data', () => {
  it('gives every destination enough to fill a trip', () => {
    const interests = PLAN_INTERESTS.map(i => i[0]);
    for (const [name, d] of Object.entries(DESTS)) {
      for (const slot of ['day', 'evening', 'night', 'food'])
        expect(
          d.items.some(i => i.s === slot),
          `${name}: ${slot}`,
        ).toBe(true);
      expect(d.items.filter(i => i.s === 'day').length, name).toBeGreaterThanOrEqual(6);
      for (const i of d.items) for (const t of i.tags) expect(interests).toContain(t);
    }
  });

  it('has a photo file for every photo it uses', () => {
    for (const kind of PHOTOS)
      for (const size of ['', '-480'])
        expect(existsSync(`public/images/${kind}${size}.webp`), kind).toBe(true);
    for (const d of Object.values(DESTS)) expect(PHOTOS.has(d.art)).toBe(true);
  });

  it('gives every host city places, and a university and a day trip', () => {
    for (const [name, c] of Object.entries(CITIES)) {
      expect(PLACES[name]?.length, name).toBeGreaterThanOrEqual(4);
      expect(c.host && c.day.title && c.cc, name).toBeTruthy();
      expect(PHOTOS.has(c.art), name).toBe(true);
    }
    const ids = Object.values(PLACES)
      .flat()
      .map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('offers every destination except Lake Bled as a host city', () => {
    for (const d of Object.keys(DESTS)) if (d !== 'Lake Bled') expect(CITIES).toHaveProperty(d);
  });

  it('shows a different photo for each place of a city, with its author and license', () => {
    for (const [city, places] of Object.entries(PLACES)) {
      expect(new Set(places.map(p => p.art)).size, city).toBe(places.length);
      for (const p of places.filter(p => p.art.startsWith('place-'))) {
        const [author, license, page] = PHOTO_CREDITS[p.art];
        expect(author.length, p.name).toBeGreaterThan(1);
        expect(license, p.name).toMatch(/^(CC|Public domain|FAL)/);
        expect(page).toMatch(/^https:\/\/commons\.wikimedia\.org/);
      }
    }
  });

  it('says who each official price is for', () => {
    const priced = [...Object.values(DESTS).flatMap(d => d.items), ...Object.values(PLACES).flat()];
    for (const x of priced.filter(x => x.url)) {
      expect(isHttps(x.url)).toBe(true);
      expect(x.note.length).toBeGreaterThan(3);
    }
  });

  it('links every event to an official page, in order of dates', () => {
    for (const e of EVENTS) {
      expect(Object.keys(CITIES)).toContain(e.city);
      expect(isHttps(e.url)).toBe(true);
      expect(e.end >= e.date).toBe(true);
    }
    for (const city of Object.keys(CITIES))
      expect(
        EVENTS.some(e => e.city === city),
        city,
      ).toBe(true);
  });

  it('only sends students to destinations that exist', () => {
    for (const s of STUDENTS) for (const w of s.wants) expect(Object.keys(DESTS)).toContain(w);
  });

  it('reads the weather answer', () => {
    const w = readWeather({
      current: { temperature_2m: 4.4, weather_code: 45 },
      daily: {
        time: ['2026-10-06'],
        weather_code: [61],
        temperature_2m_max: [7.6],
        temperature_2m_min: [-0.6],
      },
    });
    expect(w.now).toEqual({ temp: 4, text: 'fog' });
    expect(w.days).toEqual([{ date: '2026-10-06', max: 8, min: -1, text: 'rain' }]);
  });

  it('describes weather codes', () => {
    expect(conditionFor(0)).toBe('clear sky');
    expect(conditionFor(63)).toBe('rain');
    expect(conditionFor(95)).toBe('thunderstorm');
  });
});

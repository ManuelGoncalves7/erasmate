import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANSWER_PHOTOS, cityPhoto, OTHER_CITY_PHOTO, KEEP_IN_PLACE } from '../src/data/backgrounds.js';
import { CITIES } from '../src/data/cities.js';
import { INTERESTS } from '../src/data/interests.js';
import { BUDGETS, FREQS, GROUP_SIZES, SOCIALS, WELL } from '../src/data/options.js';
import { PHOTO_CREDITS } from '../src/data/photo-credits.js';

const photos = [
  ...Object.keys(CITIES).map(cityPhoto),
  ...Object.values(ANSWER_PHOTOS).flatMap(Object.values),
  OTHER_CITY_PHOTO,
];

describe('photos behind the questionnaire', () => {
  it('has a different photo for every answer of a step', () => {
    const options = {
      interests: INTERESTS.map(i => i.k),
      budget: BUDGETS.map(o => o[0]),
      freq: FREQS.map(o => o[0]),
      group: GROUP_SIZES.map(o => o[0]),
      social: SOCIALS.map(o => o[0]),
      wellbeing: WELL.map(o => o[0]),
    };
    for (const [field, keys] of Object.entries(options)) {
      expect(Object.keys(ANSWER_PHOTOS[field]).sort()).toEqual([...keys].sort());
      expect(new Set(Object.values(ANSWER_PHOTOS[field])).size).toBe(keys.length);
    }
  });

  it('has the files for computers and phones', () => {
    for (const name of photos) {
      for (const size of ['', '-phone'])
        expect(existsSync(`public/images/bg-${name}${size}.webp`), name + size).toBe(true);
    }
    for (const field of ['interests', 'social', 'wellbeing'])
      for (const name of Object.values(ANSWER_PHOTOS[field]))
        expect(existsSync(`public/images/bg-${name}-480.webp`), name).toBe(true);
  });

  it('credits only photos that are used', () => {
    const credited = Object.keys(PHOTO_CREDITS).filter(k => k.startsWith('bg-'));
    expect(credited.length).toBeGreaterThan(0);
    for (const key of credited) expect(photos).toContain(key.slice(3));
  });

  it('only keeps in place photos that exist', () => {
    for (const name of KEEP_IN_PLACE) expect(photos).toContain(name);
  });
});

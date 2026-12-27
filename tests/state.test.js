import { beforeEach, describe, expect, it } from 'vitest';
import { icsFor, weekItems } from '../src/services/calendar.js';
import { load, resetState, S, save, STORE_KEY } from '../src/state/store.js';
import { WEEK0 } from '../src/utils/dates.js';
import { esc } from '../src/utils/dom.js';

beforeEach(() => resetState());

describe('saved state', () => {
  it('is restored after a reload', () => {
    S.profile.name = 'Ana';
    save();
    S.profile.name = 'changed but not saved';
    load();
    expect(S.profile.name).toBe('Ana');
  });

  it('starts clean when the saved data is damaged', () => {
    localStorage.setItem(STORE_KEY, '{broken');
    load();
    expect(S.onboarded).toBe(false);
    expect(S.profile.name).toBe('');
  });
});

describe('calendar', () => {
  it('places activities and personal plans on their day', () => {
    const week = weekItems(WEEK0);
    expect(week).toHaveLength(7);
    expect(week[0].items.map(i => i.type)).toContain('personal');
    expect(week[5].items.map(i => i.title)).toContain('Padel Saturday');
  });

  it('exports events that end after midnight', () => {
    const ics = icsFor('Party, late', '2026-10-31', '23:00', 2, 'Club', '');
    expect(ics).toContain('DTSTART:20261031T230000');
    expect(ics).toContain('DTEND:20261101T010000');
    expect(ics).toContain('SUMMARY:Party  late');
  });
});

describe('esc', () => {
  it('neutralises HTML typed by the user', () => {
    expect(esc('<img src=x onerror="alert(1)">')).toBe('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    expect(esc(null)).toBe('');
  });
});

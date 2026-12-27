import { describe, expect, it } from 'vitest';
import { addDays, dowIdx, iso, mondayOf, parseISO, relDay, TODAY, WEEK0 } from '../src/utils/dates.js';

describe('dates', () => {
  it('starts the week on Monday', () => {
    expect(iso(WEEK0)).toBe('2026-10-05');
    expect(iso(mondayOf(parseISO('2026-10-11')))).toBe('2026-10-05'); // a Sunday
    expect(dowIdx(parseISO('2026-10-11'))).toBe(6);
  });

  it('converts to and from YYYY-MM-DD', () => {
    expect(iso(parseISO('2027-01-05'))).toBe('2027-01-05');
  });

  it('crosses months and the change to winter time', () => {
    expect(iso(addDays(parseISO('2026-10-24'), 2))).toBe('2026-10-26');
    expect(iso(addDays(parseISO('2026-12-31'), 1))).toBe('2027-01-01');
  });

  it('describes days close to today', () => {
    expect(relDay(TODAY)).toBe('Today');
    expect(relDay(addDays(TODAY, 1))).toBe('Tomorrow');
    expect(relDay(addDays(TODAY, -1))).toBe('Yesterday');
    expect(relDay(addDays(TODAY, 3))).toBe('Friday');
    expect(relDay('2026-10-20')).toBe('Tue, 20 Oct');
  });
});

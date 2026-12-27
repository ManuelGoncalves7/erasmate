import { beforeEach, describe, expect, it } from 'vitest';
import { DESTS } from '../src/data/destinations.js';
import { DURATIONS, STYLES, TRIP_BUDGETS } from '../src/data/options.js';
import { bestTrips, buildTrip, defaultPlan, moveTrip, nextSaturday } from '../src/services/travel.js';
import { resetState, S } from '../src/state/store.js';

const plan = changes => ({ ...defaultPlan(), dest: 'Vienna', budget: 'flex', style: 'balanced', ...changes });
const activities = trip => trip.itinerary.flatMap(d => d.items);

beforeEach(() => resetState());

describe('buildTrip', () => {
  it('gives a consistent trip for every combination of options', () => {
    for (const dest of Object.keys(DESTS))
      for (const [dur, , days] of DURATIONS)
        for (const [budget, , max] of TRIP_BUDGETS)
          for (const [style] of STYLES) {
            const t = buildTrip(plan({ dest, dur, budget, style }));
            const { transport, stay, food, activities: acts, total } = t.costs;
            expect(t.itinerary).toHaveLength(days);
            expect(total).toBe(transport + stay + food + acts);
            expect(t.match).toBeGreaterThanOrEqual(55);
            expect(t.match).toBeLessThanOrEqual(98);
            expect(t.notes.some(n => n[1].startsWith('Even optimised'))).toBe(total > max);
            for (const day of t.itinerary) {
              const times = day.items.map(x => x.time);
              expect(times).toEqual([...times].sort());
            }
          }
  });

  it('has no hotel cost on a day trip', () => {
    expect(buildTrip(plan({ dur: 'day' })).costs.stay).toBe(0);
  });

  it('switches to the cheaper style when the budget is too small', () => {
    const t = buildTrip(plan({ style: 'comfortable', budget: '50-100' }));
    expect(t.style).toBe('budget');
    expect(t.notes[0][1]).toContain('Switched to budget-friendly');
  });

  it('starts with activities only after arriving', () => {
    const items = buildTrip(plan({ dest: 'Prague', dur: 'weekend' })).itinerary[0].items; // 7 h away
    expect(items[0]).toMatchObject({ time: '06:00', kind: 'travel' });
    expect(items[1].time).toBe('14:00');
  });

  it('changes cost and time with the host city', () => {
    const fromLjubljana = buildTrip(plan({}));
    S.profile.city = 'Lisbon';
    const fromLisbon = buildTrip(plan({}));
    expect(fromLisbon.costs.transport).toBeGreaterThan(fromLjubljana.costs.transport);
    expect(fromLisbon.reasons.at(-1)).toMatch(/plane from Lisbon$/);
  });

  it('warns about long journeys on a day trip', () => {
    const warns = t => t.notes.some(n => n[1].includes('a lot for one day'));
    expect(warns(buildTrip(plan({ dest: 'Prague', dur: 'day' })))).toBe(true);
    expect(warns(buildTrip(plan({ dest: 'Lake Bled', dur: 'day' })))).toBe(false);
  });

  it('recognises a known destination typed by hand', () => {
    const t = buildTrip(plan({ dest: 'Other', other: ' vienna ' }));
    expect(t.key).toBe('Vienna');
    expect(t.wanting.length).toBeGreaterThan(0);
  });

  it('handles an unknown destination', () => {
    const t = buildTrip(plan({ dest: 'Other', other: 'Bratislava' }));
    expect(t.dest).toBe('Bratislava');
    expect(activities(t).length).toBeGreaterThan(5);
  });
});

describe('moveTrip', () => {
  it('moves every day of the itinerary', () => {
    const t = moveTrip(buildTrip(plan({ dur: 'weekend' })), '2026-11-06');
    expect(t.date).toBe('2026-11-06');
    expect(t.itinerary.map(d => [d.date, d.label])).toEqual([
      ['2026-11-06', 'Friday'],
      ['2026-11-07', 'Saturday'],
    ]);
  });
});

describe('suggestions', () => {
  it('suggests next Saturday', () => expect(nextSaturday()).toBe('2026-10-10'));

  it('never suggests the city where the student lives', () => {
    S.profile.city = 'Prague';
    expect(bestTrips().map(t => t.dest)).not.toContain('Prague');
  });

  it('suggests day trips only for close destinations', () => {
    const days = Object.fromEntries(bestTrips().map(t => [t.dest, t.days]));
    expect(days).toMatchObject({ 'Lake Bled': 1, Trieste: 1, Vienna: 2 });
    S.profile.city = 'Lisbon';
    expect(bestTrips().every(t => t.days === 2)).toBe(true);
  });
});

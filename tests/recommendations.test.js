import { beforeEach, describe, expect, it } from 'vitest';
import { invalidateItems, isPast, item } from '../src/services/items.js';
import {
  matchPct,
  peopleRanked,
  persona,
  recommended,
  score,
  sharedWith,
} from '../src/services/recommendations.js';
import { monthlyBudget, spending } from '../src/services/budget.js';
import { resetState, S } from '../src/state/store.js';

beforeEach(() => {
  resetState();
  invalidateItems();
});

describe('recommendations', () => {
  it('scores activities that match the interests higher', () => {
    S.profile.interests = ['padel'];
    const padel = score(item('a1'));
    S.profile.interests = ['gaming'];
    expect(padel).toBeGreaterThan(score(item('a1')));
  });

  it('shows no percentage when nothing matches', () => {
    Object.assign(S.profile, { interests: ['gaming'], social: [], wellbeing: [], group: 'any' });
    expect(matchPct(item('a1'))).toBe(0);
  });

  it('recommends the best future activities first', () => {
    const list = recommended('activity', 4);
    expect(list).toHaveLength(4);
    expect(list.some(isPast)).toBe(false);
    const scores = list.map(score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it('orders students by shared interests', () => {
    const shared = peopleRanked().map(s => sharedWith(s).length);
    expect(shared).toEqual([...shared].sort((a, b) => b - a));
  });

  it('describes the student with a persona', () => {
    expect(persona({ interests: ['travel', 'people'] })[0]).toBe('The Social Explorer');
    expect(persona({ interests: [] })[0]).toBe('The Open-Minded Explorer');
  });
});

describe('monthly budget', () => {
  it('uses the upper limit of the chosen range', () => {
    S.profile.budget = '100-200';
    expect(monthlyBudget()).toBe(200);
  });

  it('adds joined activities and trips of this month only', () => {
    S.joined = ['a1', 'a4'];
    S.trips = [
      { date: '2026-10-17', costs: { total: 80 } },
      { date: '2026-11-07', costs: { total: 500 } },
    ];
    const acts = item('a1').cost + item('a4').cost;
    expect(spending()).toEqual({ acts, trips: 80, total: acts + 80 });
  });
});

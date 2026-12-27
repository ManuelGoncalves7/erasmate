import { beforeEach, describe, expect, it } from 'vitest';
import { buildTrip, defaultPlan } from '../src/services/travel.js';
import { planFromHash, tripLink } from '../src/services/trip-link.js';
import { resetState } from '../src/state/store.js';

const hashOf = link => link.slice(link.indexOf('#'));

beforeEach(() => resetState());

describe('shared trip links', () => {
  it('gives the same plan back', () => {
    const plan = { ...defaultPlan(), dest: 'Prague', dur: 'short', budget: '200-350', style: 'comfortable' };
    const read = planFromHash(hashOf(tripLink(buildTrip(plan))), defaultPlan());
    expect(read).toMatchObject({ dest: 'Prague', dur: 'short', budget: '200-350', date: plan.date });
    expect(read.interests).toEqual(plan.interests);
  });

  it('keeps destinations typed by hand, including special characters', () => {
    const plan = { ...defaultPlan(), dest: 'Other', other: 'A Coruña & "Vigo"' };
    const read = planFromHash(hashOf(tripLink(buildTrip(plan))), defaultPlan());
    expect(read).toMatchObject({ dest: 'Other', other: 'A Coruña & "Vigo"' });
  });

  it('ignores invalid values', () => {
    const d = defaultPlan();
    const hash = '#/planner?dest=Vienna&dur=forever&budget=x&style=x&interests=hacking&date=2020-01-01';
    expect(planFromHash(hash, d)).toEqual({ ...d, dest: 'Vienna', other: '' });
    expect(planFromHash('#/planner?dest=constructor', d)).toMatchObject({ dest: 'Other' });
  });

  it('ignores addresses without a trip', () => {
    for (const h of ['', '#/planner', '#/planner?dur=day', '#/discover?dest=Vienna'])
      expect(planFromHash(h, defaultPlan())).toBeNull();
  });
});

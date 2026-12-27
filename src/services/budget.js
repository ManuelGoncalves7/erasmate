/* Monthly budget calculations. */
import { BUDGETS } from '../data/options.js';
import { item } from './items.js';
import { S } from '../state/store.js';
import { TODAY, parseISO } from '../utils/dates.js';

export function monthlyBudget() {
  return BUDGETS.find(b => b[0] === S.profile.budget)[2];
}

export function spending() {
  const now = TODAY,
    m = now.getMonth(),
    y = now.getFullYear();
  const inMonth = d => {
    const x = parseISO(d);
    return x.getMonth() === m && x.getFullYear() === y;
  };
  const acts = S.joined
    .map(item)
    .filter(Boolean)
    .filter(i => inMonth(i.date))
    .reduce((s, i) => s + i.cost, 0);
  const trips = S.trips.filter(t => inMonth(t.date)).reduce((s, t) => s + t.costs.total, 0);
  return { acts, trips, total: acts + trips };
}

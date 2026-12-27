/* Links that open the travel planner with the same trip, so it can be shared without a server. */
import { DESTS } from '../data/destinations.js';
import { DURATIONS, PLAN_INTERESTS, STYLES, TRIP_BUDGETS } from '../data/options.js';
import { iso, TODAY } from '../utils/dates.js';

const has = (options, key) => options.some(o => o[0] === key);

/* Address of the app without the route. */
export const appUrl = () => location.origin + location.pathname;

export function tripLink(trip) {
  const q = new URLSearchParams({
    dest: trip.dest,
    dur: DURATIONS.find(d => d[2] === trip.days)[0],
    budget: trip.budget,
    style: trip.style,
    interests: trip.interests.join(','),
    date: trip.date,
  });
  return `${appUrl()}#/planner?${q}`;
}

/* Turns a shared link back into a plan. Unknown values are ignored: anyone can edit a link. */
export function planFromHash(hash, defaults) {
  const [path, query] = hash.split('?');
  if (path !== '#/planner' || !query) return null;
  const q = new URLSearchParams(query);
  const dest = (q.get('dest') || '').trim().slice(0, 60);
  if (!dest) return null;
  const known = Object.hasOwn(DESTS, dest);
  const interests = (q.get('interests') || '').split(',').filter(i => has(PLAN_INTERESTS, i));
  const date = q.get('date') || '';
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(new Date(date)) && date >= iso(TODAY);
  return {
    ...defaults,
    dest: known ? dest : 'Other',
    other: known ? '' : dest,
    dur: has(DURATIONS, q.get('dur')) ? q.get('dur') : defaults.dur,
    budget: has(TRIP_BUDGETS, q.get('budget')) ? q.get('budget') : defaults.budget,
    style: has(STYLES, q.get('style')) ? q.get('style') : defaults.style,
    interests: interests.length ? interests : defaults.interests,
    date: validDate ? date : defaults.date,
  };
}

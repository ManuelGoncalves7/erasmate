/* Matching between the student profile, activities and other students. */
import { BUDGETS } from '../data/options.js';
import { STUDENTS } from '../data/students.js';
import { ci } from './city.js';
import { going, isPast, allItems } from './items.js';
import { S } from '../state/store.js';
import { clamp } from '../utils/helpers.js';

export function prefTags() {
  const p = S.profile,
    t = new Set(p.interests);
  if (p.social.includes('parties')) t.add('nightlife');
  if (p.social.includes('sports')) t.add('sports');
  if (p.social.includes('similar') || p.social.includes('communities')) t.add('people');
  if (p.wellbeing.includes('lonely') || p.wellbeing.includes('people')) t.add('people');
  if (p.wellbeing.includes('stress') || p.wellbeing.includes('routine')) t.add('wellbeing');
  return t;
}

export function score(it) {
  const p = new Set(S.profile.interests),
    x = prefTags();
  let s = 0;
  it.tags.forEach(t => {
    if (p.has(t)) s += 2;
    else if (x.has(t)) s += 1;
  });
  const budget = BUDGETS.find(b => b[0] === S.profile.budget)[2];
  if (budget <= 100 && it.cost === 0) s += 1;
  if (S.profile.group === 'small' && it.max && it.max <= 12) s += 1;
  if (S.profile.group === 'large' && going(it) > 30) s += 1;
  return s;
}

export function matchPct(it) {
  const s = score(it);
  return s <= 0 ? 0 : clamp(52 + s * 9, 55, 98);
}

export function sharedTags(it) {
  return it.tags.filter(t => S.profile.interests.includes(t));
}

export function upcoming(list) {
  return list.filter(it => !isPast(it));
}

export function recommended(kind = 'activity', n = 4) {
  return upcoming(allItems().filter(i => i.kind === kind))
    .sort((a, b) => score(b) - score(a) || a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .slice(0, n);
}

export function sharedWith(s) {
  return s.interests.filter(i => S.profile.interests.includes(i));
}

/* Most shared interests first; on a tie, students from abroad before locals. */
export function peopleRanked() {
  return STUDENTS.slice().sort(
    (a, b) => sharedWith(b).length - sharedWith(a).length || (a.cc === ci().cc) - (b.cc === ci().cc),
  );
}

/* Interests that each kind of place suits. */
const PLACE_INTERESTS = {
  Landmark: ['travel', 'culture'],
  Museum: ['culture'],
  Culture: ['culture', 'music'],
  Neighbourhood: ['people', 'nightlife', 'food'],
  Market: ['food'],
  Park: ['nature', 'sports', 'wellbeing'],
  Nature: ['nature', 'sports'],
  Beach: ['nature', 'sports'],
  Wellness: ['wellbeing'],
  'Day trip': ['travel', 'nature'],
};

export const placeInterests = p =>
  (PLACE_INTERESTS[p.cat] || []).filter(i => S.profile.interests.includes(i));

/* Places that share more interests with the student come first. Equal ones keep their order. */
export const placesRanked = places =>
  [...places].sort((a, b) => placeInterests(b).length - placeInterests(a).length);

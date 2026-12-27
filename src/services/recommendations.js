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

export function persona(p) {
  const i = new Set(p.interests);
  if (i.has('travel') && (i.has('people') || i.has('nightlife')))
    return [
      'The Social Explorer',
      'You collect cities and friends at the same pace. Expect weekend trips with new people and lively evenings.',
    ];
  if (i.has('nature') && (i.has('sports') || i.has('travel')))
    return [
      'The Outdoor Adventurer',
      "Lakes, peaks and fresh air. We'll prioritise hikes, day trips and active groups.",
    ];
  if (i.has('culture') || i.has('music'))
    return [
      'The Culture Seeker',
      "Museums, concerts and hidden corners. We'll surface the city's cultural side.",
    ];
  if (i.has('sports') || i.has('football') || i.has('padel'))
    return [
      'The Active Teammate',
      'You meet people through games and sport. Expect matches, courts and teams to join.',
    ];
  if (i.has('food'))
    return ['The Food Explorer', 'Markets, dinners and local dishes, the tastiest way to make friends.'];
  if (i.has('wellbeing'))
    return [
      'The Balanced Explorer',
      "Calm, curious and intentional. We'll keep things low-pressure and well-paced.",
    ];
  return ['The Open-Minded Explorer', "A bit of everything. We'll mix it up and learn as you go."];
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

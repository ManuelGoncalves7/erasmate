/* Travel engine: builds itineraries and cost estimates with local rules (no external AI). */
import { DESTS } from '../data/destinations.js';
import { DURATIONS, TRIP_BUDGETS, PLAN_INTERESTS, STYLES } from '../data/options.js';
import { STUDENTS } from '../data/students.js';
import { monthlyBudget } from './budget.js';
import { city } from './city.js';
import { closerDestinations, distanceKm, transportBetween } from './transport.js';
import { S } from '../state/store.js';
import { addDays, TODAY, dowIdx, iso, parseISO, DOW_LONG } from '../utils/dates.js';
import { clamp, uid } from '../utils/helpers.js';

export function nextSaturday() {
  const d = addDays(TODAY, (5 - dowIdx(TODAY) + 7) % 7 || 7);
  return iso(d);
}

export function profileToPlanInterests(p = S.profile) {
  const m = new Set();
  const i = p.interests;
  if (i.includes('nightlife') || i.includes('music')) m.add('nightlife');
  if (i.includes('culture') || i.includes('travel')) m.add('culture');
  if (i.includes('travel')) m.add('architecture');
  if (i.includes('food')) m.add('food');
  if (i.includes('nature') || i.includes('sports') || i.includes('wellbeing')) m.add('nature');
  if (i.includes('people') || p.social.includes('trips')) m.add('social');
  if (!m.size) ['culture', 'food', 'social'].forEach(x => m.add(x));
  return [...m];
}

export function defaultPlan() {
  const mb = monthlyBudget();
  return {
    dest: Object.keys(DESTS).find(d => d !== S.profile.city),
    other: '',
    dur: 'weekend',
    budget: mb <= 100 ? 'u50' : mb <= 350 ? '50-100' : '100-200',
    interests: profileToPlanInterests(),
    style: mb <= 200 ? 'budget' : 'balanced',
    date: nextSaturday(),
  };
}

export function genericDest() {
  return {
    country: '',
    art: 'city',
    ci: 1.1,
    items: [
      { t: 'Explore the old town', tags: ['architecture', 'culture'], c: 0, s: 'day' },
      { t: 'Main museum', tags: ['culture'], c: 10, s: 'day', alt: 'Free walking tour' },
      { t: 'Local market', tags: ['food', 'shopping'], c: 0, s: 'day' },
      { t: 'City park & viewpoint', tags: ['nature'], c: 0, s: 'day' },
      { t: 'Shopping street', tags: ['shopping'], c: 0, s: 'day' },
      { t: 'Café hopping', tags: ['food', 'social'], c: 5, s: 'day' },
      { t: 'Student bar district', tags: ['nightlife', 'social'], c: 8, s: 'night' },
      { t: 'Sunset walk', tags: ['nature'], c: 0, s: 'evening' },
      { t: 'Local specialities dinner', tags: ['food'], c: 10, s: 'food' },
      { t: 'Dinner with other Erasmus students', tags: ['social', 'food'], c: 0, s: 'food' },
    ],
  };
}

/* Day trips are suggested up to this distance, and a longer journey than this gets a warning. */
const DAY_TRIP_KM = 100;
const MAX_DAY_TRIP_HOURS = 3;

export const RATES = {
  budget: { bed: 18, food: 12, tr: 1 },
  balanced: { bed: 34, food: 20, tr: 1.2 },
  comfortable: { bed: 62, food: 32, tr: 1.55 },
};

/* A destination typed by hand can be one we already know (for example "vienna"). */
function resolveDest(p) {
  if (p.dest !== 'Other') return { key: p.dest, name: p.dest };
  const typed = p.other.trim();
  const known = Object.keys(DESTS).find(d => d.toLowerCase() === typed.toLowerCase());
  return known ? { key: known, name: known } : { key: 'Other', name: typed || 'Your destination' };
}

/* Departure time that reaches the destination by midday, but never before 06:00. */
function firstDay(hours) {
  const depart = Math.min(9, Math.max(6, Math.floor(12 - (hours ?? 3))));
  return { depart: String(depart).padStart(2, '0') + ':00', arrival: depart + (hours ?? 3) };
}

export function buildTrip(p) {
  const { key, name: destName } = resolveDest(p);
  const D = DESTS[key] || genericDest();
  const travel = transportBetween(city(), destName);
  const dur = DURATIONS.find(d => d[0] === p.dur),
    days = dur[2],
    nights = days - 1;
  const bMax = TRIP_BUDGETS.find(b => b[0] === p.budget)[2];
  const ints = p.interests.length ? p.interests : ['culture', 'food', 'social'];
  const used = new Set();
  const scored = D.items.map((x, i) => ({
    ...x,
    sc: x.tags.filter(t => ints.includes(t)).length * 10 - i * 0.1,
  }));
  const take = (slot, pred) => {
    const c = scored
      .filter(x => x.s === slot && !used.has(x.t) && (!pred || pred(x)))
      .sort((a, b) => b.sc - a.sc)[0];
    if (c) used.add(c.t);
    return c;
  };
  const fillers = [
    'Free time to wander a new neighbourhood',
    'Slow morning & local bakery',
    'Viewpoint & photo walk',
    'Day trip to a nearby town',
    'Rest & recharge time',
  ];
  let fi = 0;
  const dayItem = () => {
    const c = take('day', x => x.sc > 0) || take('day');
    return c
      ? { t: c.t, c: c.c, alt: c.alt, tags: c.tags }
      : { t: fillers[fi++ % fillers.length], c: 0, tags: ['nature'] };
  };
  const start = parseISO(p.date || nextSaturday());
  const it = [];
  let dinnerSocial = false;
  for (let d = 0; d < days; d++) {
    const date = addDays(start, d),
      first = d === 0,
      last = d === days - 1 && days > 1,
      single = days === 1;
    const items = [];
    const push = (time, o, kind) => items.push({ time, kind: kind || 'act', ...o });
    if (single) {
      push('07:30', { t: 'Travel to ' + destName, c: 0, tags: [] }, 'travel');
      const arrival = 7.5 + (travel.hours ?? 3);
      if (arrival <= 10.5) push('10:30', dayItem());
      if (arrival <= 12.5) push('12:30', foodItem());
      if (arrival <= 14) push('14:00', dayItem());
      push('16:30', dayItem());
      push('19:00', { t: 'Return journey', c: 0, tags: [] }, 'travel');
    } else if (first) {
      const { depart, arrival } = firstDay(travel.hours);
      push(depart, { t: 'Travel to ' + destName, c: 0, tags: [] }, 'travel');
      if (arrival <= 12) push('12:00', dayItem());
      if (arrival <= 14) push('14:00', dayItem());
      const cafe = take('day', x => x.tags.includes('food'));
      push('17:00', cafe ? { t: cafe.t, c: cafe.c, alt: cafe.alt, tags: cafe.tags } : dayItem());
      push('20:00', dinnerItem());
      nightSlot('22:00', push);
    } else if (last) {
      push('10:00', { t: 'Breakfast', c: 0, tags: ['food'] }, 'food');
      push('11:00', dayItem());
      push('14:00', dayItem());
      push('16:00', { t: 'Return journey', c: 0, tags: [] }, 'travel');
    } else {
      push('10:00', dayItem());
      push('13:00', foodItem());
      push('15:00', dayItem());
      const ev = take('evening');
      if (ev) push('18:00', { t: ev.t, c: ev.c, tags: ev.tags });
      push('20:00', dinnerItem());
      nightSlot('22:00', push);
    }
    it.push({ label: DOW_LONG[dowIdx(date)], date: iso(date), items });
  }
  function foodItem() {
    const c = take('food', x => x.t.indexOf('Erasmus') < 0);
    return c
      ? { t: c.t, c: 0, tags: c.tags, kind: 'food' }
      : { t: 'Lunch at a local spot', c: 0, tags: ['food'], kind: 'food' };
  }
  function dinnerItem() {
    if (ints.includes('social') && !dinnerSocial) {
      dinnerSocial = true;
      used.add('Dinner with other Erasmus students');
      return { t: 'Dinner with other Erasmus students', c: 0, tags: ['social', 'food'], kind: 'social' };
    }
    return foodItem();
  }
  function nightSlot(time, push) {
    if (ints.includes('nightlife')) {
      const n = take('night');
      if (n) {
        push(time, { t: n.t + ' — nightlife pick', c: n.c, tags: n.tags });
        return;
      }
    }
    const e = take('evening');
    if (e) push(time, { t: e.t, c: e.c, tags: e.tags });
  }
  const notes = [];
  const calc = style => {
    const r = RATES[style];
    const acts = it.reduce(
      (s, day) => s + day.items.filter(x => x.kind === 'act').reduce((a, x) => a + (x.c || 0), 0),
      0,
    );
    return {
      transport: Math.round(travel.price * r.tr),
      stay: Math.round(nights * r.bed * D.ci),
      food: Math.round(days * r.food * D.ci),
      activities: acts,
    };
  };
  let style = p.style,
    costs = calc(style);
  const tot = c => c.transport + c.stay + c.food + c.activities;
  if (tot(costs) > bMax && style !== 'budget') {
    style = 'budget';
    costs = calc(style);
    notes.push([
      'info',
      `Switched to budget-friendly stays and transport to fit your ${TRIP_BUDGETS.find(b => b[0] === p.budget)[1]} budget.`,
    ]);
  }
  if (tot(costs) > bMax) {
    let swaps = 0;
    it.forEach(day =>
      day.items.forEach(x => {
        if (x.kind === 'act' && x.c > 0 && x.alt && tot(costs) > bMax) {
          x.t = x.alt;
          x.c = 0;
          x.swapped = true;
          swaps++;
          costs = calc(style);
        }
      }),
    );
    if (swaps)
      notes.push([
        'info',
        `Swapped ${swaps} paid ${swaps === 1 ? 'activity' : 'activities'} for free alternatives to optimise your budget.`,
      ]);
  }
  costs.total = tot(costs);
  if (costs.total > bMax) {
    const closer = closerDestinations(city(), destName).slice(0, 2);
    notes.push([
      'warn',
      `Even optimised, this trip is about €${costs.total}. Consider a shorter trip or ${closer.length ? 'a closer destination like ' + closer.join(' or ') : 'a higher budget'}.`,
    ]);
  } else if (bMax !== Infinity)
    notes.push(['ok', `€${bMax - costs.total} under your budget — room for a souvenir or an extra coffee.`]);
  if (days === 1 && travel.hours > MAX_DAY_TRIP_HOURS)
    notes.push([
      'warn',
      `${destName} is ${travel.time} each way, which is a lot for one day. A weekend would work better.`,
    ]);
  const matched = ints.filter(t => D.items.some(x => x.tags.includes(t)));
  const wanting = STUDENTS.filter(s => s.wants.includes(key));
  const reasons = [
    `Matches your interests: ${matched.map(t => PLAN_INTERESTS.find(x => x[0] === t)[1]).join(', ') || 'a bit of everything'}`,
    costs.total <= bMax
      ? `Fits your budget: €${costs.total}${bMax !== Infinity ? ' of €' + bMax : ''}`
      : `Optimised for your budget where possible`,
    wanting.length
      ? `${wanting.length} Erasmus students in ${city()} want to go too`
      : `Great for meeting other travellers`,
    travel.hours === null ? `Check travel times from ${city()}` : `${travel.time} from ${city()}`,
  ];
  const match = clamp(
    Math.round(58 + (matched.length / Math.max(1, ints.length)) * 30 + (costs.total <= bMax ? 8 : -6)),
    55,
    98,
  );
  return {
    id: uid('trip'),
    dest: destName,
    key,
    country: D.country,
    art: D.art,
    days,
    durLabel: dur[1],
    style,
    styleLabel: STYLES.find(s => s[0] === style)[1],
    budget: p.budget,
    interests: ints,
    itinerary: it,
    costs,
    notes,
    reasons,
    match,
    time: travel.time,
    date: p.date || nextSaturday(),
    wanting: wanting.map(s => s.id),
  };
}

export function bestTrips() {
  const ints = profileToPlanInterests(),
    mb = monthlyBudget();
  const budget = mb <= 100 ? 'u50' : mb <= 350 ? '50-100' : '100-200',
    style = mb <= 200 ? 'budget' : 'balanced';
  return Object.keys(DESTS)
    .filter(d => d !== S.profile.city)
    .map(d => {
      const t = buildTrip({
        dest: d,
        other: '',
        dur: (distanceKm(city(), d) ?? Infinity) <= DAY_TRIP_KM ? 'day' : 'weekend',
        budget,
        interests: ints,
        style,
        date: nextSaturday(),
      });
      t.rank =
        t.match +
        t.wanting.length * 3 -
        t.costs.total / 15 +
        (S.profile.interests.includes('travel') && t.days > 1 ? 5 : 0);
      return t;
    })
    .sort((a, b) => b.rank - a.rank);
}

/* The same trip on another date: itinerary days move with it. */
export function moveTrip(trip, date) {
  const itinerary = trip.itinerary.map((day, i) => {
    const d = addDays(parseISO(date), i);
    return { ...day, label: DOW_LONG[dowIdx(d)], date: iso(d) };
  });
  return { ...trip, date, itinerary };
}

export const tripSig = t => t.dest + '|' + t.date + '|' + t.days;

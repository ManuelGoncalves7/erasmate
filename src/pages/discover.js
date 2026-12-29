/* Discover page: activities, places and events. */
import { emptyState } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { activityList, eventAgenda, placeList } from '../components/listings.js';
import { CATEGORIES } from '../data/activities.js';
import { placesFor, city } from '../services/city.js';
import { allItems, isPast, going } from '../services/items.js';
import { placesRanked, score } from '../services/recommendations.js';
import { ui } from '../state/ui.js';
import { addDays, parseISO, TODAY } from '../utils/dates.js';
import { esc } from '../utils/dom.js';

export function discoverList() {
  const d = ui.disc,
    q = d.q.trim().toLowerCase();
  let list = allItems().filter(i => i.kind === 'activity' && !isPast(i));
  if (d.cat === 'Free') list = list.filter(i => i.cost === 0);
  else if (d.cat !== 'All') list = list.filter(i => i.cat === d.cat);
  if (q)
    list = list.filter(i => (i.title + ' ' + i.desc + ' ' + i.loc + ' ' + i.cat).toLowerCase().includes(q));
  const s = {
    match: (a, b) => score(b) - score(a) || a.date.localeCompare(b.date),
    soon: (a, b) => (a.date + a.time).localeCompare(b.date + b.time),
    cheap: (a, b) => a.cost - b.cost || score(b) - score(a),
    popular: (a, b) => going(b) - going(a),
  }[d.sort];
  return list.sort(s);
}

export function eventList() {
  const d = ui.disc,
    q = d.evQ.trim().toLowerCase();
  let list = allItems().filter(i => i.kind === 'event' && !isPast(i));
  const month = +addDays(TODAY, 30),
    quarter = +addDays(TODAY, 90);
  const f = {
    all: () => true,
    month: x => x <= month,
    quarter: x => x > month && x <= quarter,
    later: x => x > quarter,
  }[d.evRange];
  list = list.filter(i => f(+parseISO(i.date)));
  if (q)
    list = list.filter(i => (i.title + ' ' + i.desc + ' ' + i.loc + ' ' + i.cat).toLowerCase().includes(q));
  return list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export function discGrid() {
  const d = ui.disc;
  if (d.tab === 'activities') {
    const list = discoverList();
    // Only the best match of the whole list deserves the big spot
    const withFeature = d.sort === 'match' && d.cat === 'All' && !d.q.trim();
    return list.length
      ? activityList(list, withFeature)
      : emptyState(
          'search',
          'No activities match',
          'Try another filter or search term, or create your own activity.',
          `<button type="button" class="btn btn-primary btn-sm mt-8" data-a="create">${ic('plus', 15)} Create activity</button>`,
        );
  }
  if (d.tab === 'events') {
    const list = eventList();
    return list.length
      ? eventAgenda(list)
      : emptyState('calendar', 'No events in this range', 'Try a different date range or clear your search.');
  }
  return placeList(placesRanked(placesFor(city())).filter(p => d.placeCat === 'All' || p.cat === d.placeCat));
}

const INTRO = {
  activities: 'Examples from simulated students. Join one to add it to your calendar.',
  places: 'Real places. A price with “About” is our estimate; the others come from official sites.',
  events: 'Real events. Check the official site for tickets and changes.',
};
const SORTS = [
  ['match', 'Best match'],
  ['soon', 'Soonest'],
  ['cheap', 'Cheapest'],
  ['popular', 'Most popular'],
];
const RANGES = [
  ['all', 'All dates'],
  ['month', 'Next 30 days'],
  ['quarter', 'In 1 to 3 months'],
  ['later', 'Later'],
];

const chips = (action, options, current) =>
  `<div class="chips">${options.map(([v, label]) => `<button type="button" class="chip ${v === current ? 'active' : ''}" data-a="${action}" data-v="${v}" aria-pressed="${v === current}">${label}</button>`).join('')}</div>`;

const searchBox = (name, value, label) =>
  `<div class="search">${ic('search', 17)}<input type="search" data-in="${name}" value="${esc(value)}" placeholder="${label}" aria-label="${label}"></div>`;

function toolbar(places) {
  const d = ui.disc;
  if (d.tab === 'activities')
    return `${searchBox('disc-q', d.q, 'Search activities')}
      <label class="sort">Sort by <select class="select" data-in="disc-sort">${SORTS.map(([v, label]) => `<option value="${v}" ${d.sort === v ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      ${chips(
        'disc-cat',
        CATEGORIES.map(c => [c, c]),
        d.cat,
      )}`;
  if (d.tab === 'events')
    return searchBox('ev-q', d.evQ, 'Search events') + chips('ev-range', RANGES, d.evRange);
  const cats = ['All', ...new Set(places.map(p => p.cat))];
  return chips(
    'place-cat',
    cats.map(c => [c, c]),
    d.placeCat,
  );
}

export function discoverPage() {
  const d = ui.disc,
    places = placesFor(city()),
    count = kind => allItems().filter(i => i.kind === kind && !isPast(i)).length;
  const tabs = [
    ['activities', 'Activities', count('activity')],
    ['places', 'Places', places.length],
    ['events', 'Events', count('event')],
  ];
  if (!places.some(p => p.cat === d.placeCat)) d.placeCat = 'All'; // the new city may not have that category
  return `
  <div class="page-head"><div><h1>Discover ${esc(city())}</h1><p>${INTRO[d.tab]}</p></div>
    <button type="button" class="btn btn-ghost" data-a="create">${ic('plus', 16)} Create activity</button></div>
  <div class="seg" role="tablist" aria-label="What to discover">${tabs.map(([v, label, n]) => `<button type="button" role="tab" aria-selected="${d.tab === v}" class="${d.tab === v ? 'active' : ''}" data-a="disc-tab" data-v="${v}">${label} <span class="subtle">${n}</span></button>`).join('')}</div>
  <div class="discover-tools">${toolbar(places)}</div>
  <div id="discGrid">${discGrid()}</div>`;
}

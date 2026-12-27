/* Discover page: activities, places and events. */
import { actCard, emptyState, placeCard } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { CATEGORIES, CAT_STYLE } from '../data/activities.js';
import { placesFor, city } from '../services/city.js';
import { allItems, isPast, going } from '../services/items.js';
import { score } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { addDays, WEEK0, parseISO } from '../utils/dates.js';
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
  const endWeek = +addDays(WEEK0, 7),
    sat = +addDays(WEEK0, 4),
    nextWk = +addDays(WEEK0, 14);
  const f = {
    all: () => true,
    week: x => x < endWeek,
    weekend: x => x >= sat && x < endWeek,
    next: x => x >= endWeek && x < nextWk,
    later: x => x >= nextWk,
  }[d.evRange];
  list = list.filter(i => f(+parseISO(i.date)));
  if (q)
    list = list.filter(i => (i.title + ' ' + i.desc + ' ' + i.loc + ' ' + i.cat).toLowerCase().includes(q));
  return list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export function discGrid() {
  const d = ui.disc;
  if (d.tab === 'activities') {
    const l = discoverList();
    return l.length
      ? `<div class="auto-grid">${l.map(actCard).join('')}</div>`
      : emptyState(
          'search',
          'No activities match',
          'Try another filter or search term — or create your own activity.',
          `<button class="btn btn-primary btn-sm mt-8" data-a="create">${ic('plus', 15)} Create activity</button>`,
        );
  }
  if (d.tab === 'events') {
    const l = eventList();
    return l.length
      ? `<div class="auto-grid">${l.map(actCard).join('')}</div>`
      : emptyState('calendar', 'No events in this range', 'Try a different date range or clear your search.');
  }
  const pl = placesFor(city()).filter(p => d.placeCat === 'All' || p.cat === d.placeCat);
  return `<div class="auto-grid">${pl.map(placeCard).join('')}</div>`;
}

export function discoverPage() {
  const d = ui.disc,
    n = {
      activities: allItems().filter(i => i.kind === 'activity' && !isPast(i)).length,
      places: placesFor(city()).length,
      events: allItems().filter(i => i.kind === 'event' && !isPast(i)).length,
    };
  const placeCats = ['All', ...new Set(placesFor(city()).map(p => p.cat))];
  let toolbar;
  if (d.tab === 'activities')
    toolbar = `
    <div class="between" style="flex-wrap:wrap;margin-bottom:14px">
      <div class="search" style="max-width:340px">${ic('search', 17)}<input type="search" data-in="disc-q" value="${esc(d.q)}" placeholder="Search activities by name…" aria-label="Search activities" style="padding-right:12px"></div>
      <label class="row small muted" style="gap:8px">Sort by <select class="select" data-in="disc-sort" style="width:auto;height:36px">${[
        ['match', 'Best match'],
        ['soon', 'Soonest'],
        ['cheap', 'Cheapest'],
        ['popular', 'Most popular'],
      ]
        .map(o => `<option value="${o[0]}" ${d.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`)
        .join('')}</select></label>
    </div>
    <div class="chips" style="margin-bottom:20px">${CATEGORIES.map(c => `<button class="chip ${d.cat === c ? 'active' : ''}" data-a="disc-cat" data-v="${c}">${c === 'All' ? '' : ic((CAT_STYLE[c] || ['', '', 'euro'])[2], 14)}${c === 'Free' ? 'Free activities' : c}</button>`).join('')}</div>`;
  else if (d.tab === 'events')
    toolbar = `
    <div class="between" style="flex-wrap:wrap;margin-bottom:20px">
      <div class="search" style="max-width:340px">${ic('search', 17)}<input type="search" data-in="ev-q" value="${esc(d.evQ)}" placeholder="Search events, festivals, concerts…" aria-label="Search events" style="padding-right:12px"></div>
      <div class="chips">${[
        ['all', 'All dates'],
        ['week', 'This week'],
        ['weekend', 'This weekend'],
        ['next', 'Next week'],
        ['later', 'Later'],
      ]
        .map(
          o =>
            `<button class="chip ${d.evRange === o[0] ? 'active' : ''}" data-a="ev-range" data-v="${o[0]}">${o[1]}</button>`,
        )
        .join('')}</div>
    </div>`;
  else
    toolbar = `<div class="between" style="flex-wrap:wrap;margin-bottom:20px"><p class="muted">Recommended places in and around <b style="color:var(--text)">${esc(city())}</b>. ${S.savedPlaces.length} saved.</p>
    <div class="chips">${placeCats.map(c => `<button class="chip ${d.placeCat === c ? 'active' : ''}" data-a="place-cat" data-v="${c}">${c}</button>`).join('')}</div></div>`;
  return `
  <div class="page-head"><div><div class="eyebrow">${ic('compass', 14)} Discover · ${esc(city())}</div><h1>Discover your Erasmus</h1><p>Find experiences, places and activities that match your interests.</p></div>
    <button class="btn btn-primary" data-a="create">${ic('plus', 16)} Create activity</button></div>
  <div class="seg" role="tablist" style="margin-bottom:20px">${[
    ['activities', 'Activities', 'sparkles'],
    ['places', 'Places', 'pin'],
    ['events', 'Events', 'ticket'],
  ]
    .map(
      t =>
        `<button role="tab" class="${d.tab === t[0] ? 'active' : ''}" data-a="disc-tab" data-v="${t[0]}">${ic(t[2], 15)} ${t[1]} <span class="subtle xs">${n[t[0]]}</span></button>`,
    )
    .join('')}</div>
  ${toolbar}
  <div id="discGrid">${discGrid()}</div>`;
}

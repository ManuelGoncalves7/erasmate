/* My Erasmus page: the calendar first, then everything the student saved. */
import { cover } from '../components/art.js';
import { emptyState, evChip, joinBtn, listRow, placePrice, priceLabel } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { weekItems } from '../services/calendar.js';
import { city, placesFor } from '../services/city.js';
import { allItems, isJoined, isPast, item, whenStr } from '../services/items.js';
import { upcoming } from '../services/recommendations.js';
import { tripTitle } from '../services/travel.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { addDays, DOW, dowIdx, fmtDate, iso, MON, parseISO, relDay, TODAY } from '../utils/dates.js';
import { esc } from '../utils/dom.js';

const MAX_EVENTS = 3;

/* ---------- Calendar ---------- */

const dayMonth = d => `${d.getDate()} ${MON[d.getMonth()]}`;

function calendarDay(d) {
  const date = parseISO(d.date),
    today = d.date === iso(TODAY),
    canAdd = date >= TODAY;
  return `<li class="cal-day ${today ? 'today' : ''} ${canAdd ? '' : 'past'}">
    <h3><span>${today ? 'Today' : DOW[dowIdx(date)]}</span> <b>${date.getDate()}</b></h3>
    ${d.items.map(evChip).join('')}
    ${canAdd ? `<button type="button" class="cal-add" data-a="add-personal" data-v="${d.date}" aria-label="Add a plan on ${fmtDate(date, true)}">${ic('plus', 16)}</button>` : ''}</li>`;
}

/* Seven days from today, so the calendar always shows what comes next. */
function calendar() {
  const start = addDays(TODAY, ui.my.weekOffset * 7),
    days = weekItems(start);
  const free = days.every(d => !d.items.length);
  return `<section class="calendar" aria-label="Calendar">
    <div class="cal-bar"><h2>${dayMonth(start)} to ${dayMonth(addDays(start, 6))}</h2>
      <div class="row">${ui.my.weekOffset ? '<button type="button" class="btn btn-ghost btn-sm" data-a="week" data-v="0">Today</button>' : ''}
        <button type="button" class="btn btn-ghost btn-sm btn-icon" data-a="week" data-v="-1" aria-label="Previous 7 days">${ic('chevL', 16)}</button><button type="button" class="btn btn-ghost btn-sm btn-icon" data-a="week" data-v="1" aria-label="Next 7 days">${ic('chevR', 16)}</button></div></div>
    <ol class="cal">${days.map(calendarDay).join('')}</ol>
    ${free ? `<p class="muted">These days are free. <button type="button" class="text-link" data-a="nav" data-to="discover">Find something to do</button> or <button type="button" class="text-link" data-a="nav" data-to="planner">plan a trip</button>.</p>` : ''}
  </section>`;
}

/* ---------- Rows ---------- */

const row = (picture, name, details, actions) =>
  `<div class="list-item">${picture}<div class="grow">${name}<span class="small muted">${details}</span></div>${actions}</div>`;
const nameButton = (action, id, name) =>
  `<button type="button" class="bold" data-a="${action}" data-id="${id}">${esc(name)}</button>`;
const removeButton = (action, id, name, icon = 'x') =>
  `<button type="button" class="btn btn-sm btn-text btn-icon" data-a="${action}" data-id="${id}" aria-label="Remove ${esc(name)}">${ic(icon, 15)}</button>`;

const tripRow = t =>
  row(
    cover(t.art),
    nameButton('trip', t.id, tripTitle(t)),
    `${fmtDate(t.date)}, €${t.costs.total}${t.group ? `, ${esc(t.group)}` : ''}`,
    removeButton('del-trip', t.id, t.dest, 'trash'),
  );
const personalRow = p =>
  row(
    `<span class="list-blank">${ic('user', 18)}</span>`,
    nameButton('personal', p.id, p.title),
    `${relDay(p.date)}, ${p.time}`,
    removeButton('del-personal', p.id, p.title, 'trash'),
  );
const savedRow = i =>
  row(
    cover(i.art),
    nameButton('open', i.id, i.title),
    `${whenStr(i)}, ${priceLabel(i).toLowerCase()}`,
    (isPast(i) ? '' : joinBtn(i)) + removeButton('save', i.id, i.title),
  );
const placeRow = p =>
  row(
    p.art ? cover(p.art) : '',
    nameButton('place', p.id, p.name),
    `${p.cat}, ${p.dur}, ${placePrice(p).toLowerCase()}`,
    removeButton('save-place', p.id, p.name),
  );
const completedRow = i =>
  row(cover(i.art), nameButton('open', i.id, i.title), `${fmtDate(i.date)}, ${esc(i.loc)}`, '');

/* ---------- List view ---------- */

function agenda(activities) {
  const all = [
    ...activities.map(i => ({ date: i.date, time: i.time, html: listRow(i) })),
    ...S.personal
      .filter(p => parseISO(p.date) >= TODAY)
      .map(p => ({ date: p.date, time: p.time, html: personalRow(p) })),
    ...S.trips
      .filter(t => parseISO(t.date) >= TODAY)
      .map(t => ({ date: t.date, time: '00:00', html: tripRow(t) })),
  ].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  if (!all.length)
    return emptyState(
      'calendar',
      'Nothing planned yet',
      'Join an activity or save a trip.',
      `<button type="button" class="btn btn-primary btn-sm mt-8" data-a="nav" data-to="discover">See activities</button>`,
    );
  const dates = [...new Set(all.map(x => x.date))];
  return dates
    .map(
      date =>
        `<section class="list-day"><h2>${fmtDate(date, true)}</h2>${all
          .filter(x => x.date === date)
          .map(x => x.html)
          .join('')}</section>`,
    )
    .join('');
}

/* ---------- Page ---------- */

export function myerasmusPage() {
  const m = ui.my;
  const joined = S.joined.map(item).filter(Boolean);
  const next = joined
    .filter(i => !isPast(i) && !S.completed.includes(i.id))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const tabs = [
    ['upcoming', 'Joined', next, listRow, ['calendar', 'Nothing here yet', 'Join an activity in Discover.']],
    [
      'saved',
      'Saved',
      S.saved.map(item).filter(Boolean),
      savedRow,
      ['bookmark', 'Nothing saved', 'Use the bookmark on any activity or event.'],
    ],
    ['trips', 'Trips', S.trips, tripRow, ['plane', 'No trips yet', 'Save one in the Travel Planner.']],
    [
      'places',
      'Places',
      placesFor(city()).filter(p => S.savedPlaces.includes(p.id)),
      placeRow,
      ['pin', 'No saved places', 'Save places in Discover.'],
    ],
    [
      'completed',
      'Done',
      joined.filter(i => isPast(i) || S.completed.includes(i.id)),
      completedRow,
      ['check', 'Nothing done yet', 'Activities you finish appear here.'],
    ],
  ];
  // The list view already shows what the student joined
  if (m.view === 'list') tabs.shift();
  const [current, , list, toRow, empty] = tabs.find(([v]) => v === m.tab) || tabs[0];
  const events = upcoming(allItems().filter(i => i.kind === 'event'))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, MAX_EVENTS);
  return `
  <div class="page-head my-head"><div><h1>My Erasmus</h1></div>
    <div class="row-wrap"><div class="seg">${[
      ['week', 'Calendar'],
      ['list', 'List'],
    ]
      .map(
        ([v, label]) =>
          `<button type="button" class="${m.view === v ? 'active' : ''}" data-a="my-view" data-v="${v}" aria-pressed="${m.view === v}">${label}</button>`,
      )
      .join(
        '',
      )}</div><button type="button" class="btn btn-primary" data-a="add-personal">Add a plan</button></div></div>
  ${m.view === 'week' ? calendar() : agenda(next)}
  <div class="my-more"><section>
    <div class="seg" role="tablist" aria-label="Your lists">${tabs.map(([v, label, items]) => `<button type="button" role="tab" aria-selected="${current === v}" class="${current === v ? 'active' : ''}" data-a="my-tab" data-v="${v}">${label} <span class="subtle">${items.length}</span></button>`).join('')}</div>
    <div class="my-list">${list.length ? list.map(toRow).join('') : emptyState(...empty)}</div>
  </section><aside>
    <section><h2>Small things for this week</h2>
      ${S.goals
        .slice(0, 5)
        .map(
          g =>
            `<div class="goal ${g.done ? 'done' : ''}"><button type="button" class="check" data-a="goal" data-id="${g.id}" role="checkbox" aria-checked="${g.done}" aria-label="${esc(g.text)}">${ic('check', 14, '', 3)}</button><span class="gt">${esc(g.text)}</span></div>`,
        )
        .join('')}
      <button type="button" class="text-link" data-a="nav" data-to="wellbeing">Change this list</button></section>
    ${events.length ? `<section><h2>Coming up in ${esc(city())}</h2><ul class="plain-list">${events.map(e => `<li>${nameButton('open', e.id, e.title)}<span class="small muted">${whenStr(e)}${isJoined(e.id) ? '. You plan to go' : ''}</span></li>`).join('')}</ul></section>` : ''}
  </aside></div>`;
}

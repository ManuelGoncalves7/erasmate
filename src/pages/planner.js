/* Travel planner page: a short form, the itinerary and what it costs. The plan changes as soon as an option changes. */
import { cover } from '../components/art.js';
import { ic } from '../components/icons.js';
import { toast } from '../components/toast.js';
import { DESTS } from '../data/destinations.js';
import { DURATIONS, PLAN_INTERESTS, STYLES, TRIP_BUDGETS } from '../data/options.js';
import { STU } from '../data/students.js';
import { city } from '../services/city.js';
import { buildTrip, defaultPlan, tripSig, tripTitle } from '../services/travel.js';
import { destinationsFrom } from '../services/transport.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { fmtDate, iso, TODAY } from '../utils/dates.js';
import { $, esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

const needsCity = p => p.dest === 'Other' && !p.other.trim();

/* ---------- Itinerary ---------- */

/* Official prices link to their source; the others are our estimate. Food and transport are in the cost list. */
function itineraryRow(x) {
  const paid = x.kind === 'act' || !x.kind;
  const details = [
    x.note && esc(x.note).replace(/^./, c => c.toUpperCase()),
    x.swapped && 'Free alternative, to fit your budget',
    x.url && `<a href="${esc(x.url)}" target="_blank" rel="noopener">Price source</a>`,
  ].filter(Boolean);
  const price = x.c ? (x.url ? '' : 'about ') + euro(x.c) : 'free';
  return `<li><span class="it-time">${x.time}</span>
    <div><b>${esc(x.t)}</b>${details.length ? `<span class="small muted">${details.join('. ')}</span>` : ''}</div>
    <span class="it-price ${x.c ? '' : 'muted'}">${paid ? price : ''}</span></li>`;
}

const itineraryDay = d =>
  `<section class="it-day"><h3>${fmtDate(d.date, true)}</h3><ol>${d.items.map(itineraryRow).join('')}</ol></section>`;

/* ---------- Costs ---------- */

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function costs(t) {
  const { transport, stay, food, activities, total } = t.costs;
  const limit = TRIP_BUDGETS.find(b => b[0] === t.budget)[2],
    saved = S.trips.some(x => x.sig === tripSig(t));
  const lines = [
    ['Travel, there and back', transport],
    stay && [plural(t.days - 1, 'night'), stay],
    [`Food for ${plural(t.days, 'day')}`, food],
    ['Activities', activities],
  ].filter(Boolean);
  const verdict =
    limit === Infinity
      ? ''
      : total > limit
        ? `€${total - limit} over your limit of €${limit}`
        : `€${limit - total} under your limit of €${limit}`;
  return `<aside class="trip-costs" aria-labelledby="costTitle">
    <h2 id="costTitle">About €${total}</h2>
    <p class="${total > limit ? 'over' : 'muted'}">For one person${verdict ? `, ${verdict}` : ''}.</p>
    <dl>${lines.map(([label, c]) => `<div><dt>${label}</dt><dd>${euro(c)}</dd></div>`).join('')}</dl>
    ${t.notes.map(n => `<p class="small">${esc(n)}</p>`).join('')}
    <div class="trip-actions">
      <button type="button" class="btn ${saved ? 'on' : 'btn-primary'}" data-a="save-trip">${saved ? `${ic('check', 15)} Saved` : 'Save this trip'}</button>
      <button type="button" class="btn btn-ghost" data-a="invite">Share</button>
    </div>
  </aside>`;
}

/* ---------- Company ---------- */

function company(t) {
  const names = t.wanting.map(
    id => `<button type="button" class="link-name" data-a="person" data-id="${id}">${STU[id].name}</button>`,
  );
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  const inGroup = S.tripGroups.includes(t.key);
  return `<section class="trip-company"><h2>Who is coming?</h2>
    <p>${names.length ? `${list} ${names.length > 1 ? 'want' : 'wants'} to go to ${esc(t.dest)} too.` : 'Nobody has asked for this trip yet. Start a group and invite people who share your interests.'}</p>
    <div class="row-wrap">${names.length ? `<button type="button" class="btn ${inGroup ? 'on' : 'btn-ghost'}" data-a="join-trip-group" data-id="${esc(t.key)}">${inGroup ? `${ic('check', 15)} You joined` : `Join ${STU[t.wanting[0]].name}'s group`}</button>` : ''}
      <button type="button" class="btn btn-ghost" data-a="create-travel-group">Start a new group</button></div></section>`;
}

/* ---------- Page ---------- */

export function planOut() {
  const t = ui.trip;
  if (!t) return `<p class="muted plan-wait">Type a city and press “Plan my trip”.</p>`;
  const [first, last] = [t.itinerary[0].date, t.itinerary.at(-1).date];
  return `<article class="trip">
    ${cover(t.art)}
    <header><h2>${esc(tripTitle(t))}</h2>
      <p class="muted">${fmtDate(first)}${last === first ? '' : ` to ${fmtDate(last)}`}. ${t.time.replace(/^./, c => c.toUpperCase())} each way from ${esc(city())}.</p></header>
    <div class="trip-body">
      <div class="itinerary">${t.itinerary.map(itineraryDay).join('')}</div>
      ${costs(t)}
    </div>
    ${company(t)}
  </article>`;
}

export function savedTripsHtml() {
  return `<ul class="saved-trips">${S.trips
    .map(
      t =>
        `<li><button type="button" data-a="trip" data-id="${t.id}"><b>${esc(tripTitle(t))}</b><span class="small muted">${fmtDate(t.date)}, €${t.costs.total}</span></button><button type="button" class="btn btn-sm btn-text btn-icon" data-a="del-trip" data-id="${t.id}" aria-label="Remove ${esc(t.dest)}">${ic('trash', 15)}</button></li>`,
    )
    .join('')}</ul>`;
}

function planForm(p) {
  const select = (field, label, options) =>
    `<div class="field plan-${field}"><label for="plan-${field}">${label}</label><select class="select" id="plan-${field}" data-in="plan-${field}">${options.map(([v, text]) => `<option value="${esc(v)}" ${p[field] === v ? 'selected' : ''}>${text}</option>`).join('')}</select></div>`;
  const dests = destinationsFrom(city()).map(d => [d, `${d}, ${DESTS[d].country}`]);
  return `<div class="plan-form">
    ${select('dest', 'Where', [...dests, ['Other', 'Somewhere else']])}
    ${p.dest === 'Other' ? `<div class="field"><label for="planOther">Which city?</label><input class="input" id="planOther" data-in="plan-other" value="${esc(p.other)}" maxlength="60"></div>` : ''}
    <div class="field"><label for="planDate">Leaving on</label><input id="planDate" class="input" type="date" data-in="plan-date" value="${p.date}" min="${iso(TODAY)}"></div>
    ${select('dur', 'How long', DURATIONS)}
    ${select('budget', 'Budget for the trip', TRIP_BUDGETS)}
    ${select('style', 'Comfort', STYLES)}
    <p class="hint plan-hint">${STYLES.find(([v]) => v === p.style)[2]}.</p>
    <fieldset class="field"><legend>What you like</legend><div class="opt-pills">${PLAN_INTERESTS.map(
      ([v, label]) => {
        const on = p.interests.includes(v);
        return `<button type="button" class="pill ${on ? 'active' : ''}" data-a="plan-set" data-f="interests" data-v="${v}" data-multi="1" aria-pressed="${on}">${label}</button>`;
      },
    ).join('')}</div></fieldset>
    <button type="button" class="btn btn-primary btn-lg plan-go ${p.dest === 'Other' ? '' : 'phone-only'}" data-a="generate">Plan my trip</button>
  </div>`;
}

export function plannerPage() {
  ui.plan ??= defaultPlan();
  // The first plan is ready when the page opens
  if (!ui.trip && !needsCity(ui.plan)) ui.trip = buildTrip(ui.plan);
  return `
  <div class="page-head"><div><h1>Plan a trip</h1></div></div>
  <div class="planner">
    <div>${planForm(ui.plan)}
      ${S.trips.length ? `<h2 class="saved-title">Saved trips</h2>${savedTripsHtml()}` : ''}</div>
    <div id="planOut" aria-live="polite">${planOut()}</div>
  </div>`;
}

export function runGenerate(scroll) {
  if (!$('#planOut')) return; // the student already left the page
  if (needsCity(ui.plan)) {
    toast('Type the name of a city first.', 'warn');
    $('#planOther')?.focus();
    return;
  }
  ui.trip = buildTrip(ui.plan);
  $('#planOut').innerHTML = planOut();
  if (scroll || window.innerWidth < 980) $('#planOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

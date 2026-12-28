/* Lists of the Discover page. Each one starts with the item that matters most and shows the others as rows. */
import { cover } from './art.js';
import { joinBtn, placePrice, priceLabel } from './cards.js';
import { ic } from './icons.js';
import { INT } from '../data/interests.js';
import { going, isSaved, orgName, whenStr } from '../services/items.js';
import { matchPct, placeInterests, sharedTags } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { DOW, dowIdx, MON, parseISO } from '../utils/dates.js';
import { esc } from '../utils/dom.js';

/* "You like travelling and food" */
function because(interests) {
  const names = interests.slice(0, 2).map(i => INT[i].label.toLowerCase());
  return names.length ? `You like ${names.join(' and ')}.` : '';
}

/* The button covers the whole item, so all of it can be clicked but the keyboard stops only once. */
const openButton = (action, id, title) =>
  `<button type="button" class="open-item" data-a="${action}" data-id="${id}">${esc(title)}</button>`;

function saveButton(action, id, title, saved) {
  return `<button type="button" class="btn btn-sm btn-ghost btn-icon save-item ${saved ? 'saved' : ''}" data-a="${action}" data-id="${id}" aria-pressed="${saved}" aria-label="Save ${esc(title)}" title="${saved ? 'Saved' : 'Save'}">${ic('bookmark', 16)}</button>`;
}

const savePlace = p => saveButton('save-place', p.id, p.name, S.savedPlaces.includes(p.id));
const saveActivity = it => saveButton('save', it.id, it.title, isSaved(it.id));

/* ---------- Places ---------- */

export function placeList([first, ...others]) {
  const why = because(placeInterests(first));
  return `<article class="feature">
      ${cover(first.art)}
      <div class="feature-text">
        <h2>${openButton('place', first.id, first.name)}</h2>
        <p>${esc(first.desc)}</p>
        <p><b>${placePrice(first)}</b>${first.note ? ` ${esc(first.note)}` : ''}<br><span class="muted">${first.cat}. ${first.dur}. ${first.dist}.</span></p>
        ${why ? `<p class="small muted">${why}</p>` : ''}
        <div class="item-actions"><button type="button" class="btn ${S.savedPlaces.includes(first.id) ? 'on' : 'btn-primary'}" data-a="save-place" data-id="${first.id}">${S.savedPlaces.includes(first.id) ? 'Saved' : 'Save this place'}</button></div>
      </div>
    </article>
    <ul class="rows">${others.map(placeRow).join('')}</ul>`;
}

function placeRow(p) {
  return `<li class="row-item">${p.art ? cover(p.art) : ''}
    <div class="row-text"><h3>${openButton('place', p.id, p.name)}</h3><p class="muted">${esc(p.desc)}</p><p class="small muted">${p.cat}. ${p.dur}. ${p.dist}.</p></div>
    <div class="row-side"><b>${placePrice(p)}</b>${savePlace(p)}</div></li>`;
}

/* ---------- Activities ---------- */

export function activityList(items, withFeature) {
  const [first, ...others] = items;
  if (!withFeature || items.length < 2) return `<ul class="rows">${items.map(activityRow).join('')}</ul>`;
  return `<article class="feature">
      ${cover(first.art)}
      <div class="feature-text">
        <h2>${openButton('open', first.id, first.title)}</h2>
        <p>${esc(first.desc)}</p>
        <p><b>${whenStr(first)}</b><br><span class="muted">${esc(first.loc)}. ${priceLabel(first)}. ${going(first)} going.</span></p>
        <p class="small muted">${matchPct(first)}% match. ${because(sharedTags(first))}</p>
        <div class="item-actions">${joinBtn(first, '')}${saveActivity(first)}</div>
      </div>
    </article>
    <ul class="rows">${others.map(activityRow).join('')}</ul>`;
}

function activityRow(it) {
  return `<li class="row-item">${cover(it.art, '', it.emoji ? `<span class="emoji">${esc(it.emoji)}</span>` : '')}
    <div class="row-text"><h3>${openButton('open', it.id, it.title)}</h3><p>${whenStr(it)}</p><p class="small muted">${esc(it.loc)}. ${going(it)} going, by ${esc(orgName(it.org))}.</p></div>
    <div class="row-side"><b>${priceLabel(it)}</b>${saveActivity(it)}${joinBtn(it)}</div></li>`;
}

/* ---------- Events ---------- */

const MONTHS = 'January February March April May June July August September October November December'.split(
  ' ',
);

/* An agenda: events under the month when they start. */
export function eventAgenda(events) {
  const months = new Map();
  for (const e of events) {
    const d = parseISO(e.date),
      key = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    months.set(key, [...(months.get(key) || []), e]);
  }
  return [...months]
    .map(
      ([month, list]) =>
        `<section class="month"><h2>${month}</h2><ul class="rows">${list.map(eventRow).join('')}</ul></section>`,
    )
    .join('');
}

function eventRow(e) {
  const from = parseISO(e.date),
    to = parseISO(e.end || e.date);
  const until = +to === +from ? '' : `until ${to.getDate()} ${MON[to.getMonth()]}`;
  return `<li class="row-item event-item">
    <div class="event-date"><b>${from.getDate()}</b><span class="small muted">${DOW[dowIdx(from)]}${until ? `<br>${until}` : ''}</span></div>
    <div class="row-text"><h3>${openButton('open', e.id, e.title)}</h3><p>${esc(e.desc)}</p><p class="small muted">${esc(e.loc)}. ${e.time === 'All day' ? '' : `Starts at ${e.time}. `}<a href="${esc(e.url)}" target="_blank" rel="noopener">Official site</a></p></div>
    <div class="row-side">${saveActivity(e)}${joinBtn(e)}</div></li>`;
}

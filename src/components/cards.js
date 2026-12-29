/* Reusable cards, buttons and tags. */
import { cover } from './art.js';
import { ic } from './icons.js';
import { CAT_STYLE } from '../data/activities.js';

import { isPast, isJoined, going, whenStr } from '../services/items.js';
import { S } from '../state/store.js';
import { esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

export function catTag(cat, solid) {
  const st = CAT_STYLE[cat] || ['', '', 'sparkles'];
  return `<span class="tag ${solid ? 'tag-solid' : st[0]}">${ic(st[2], 13)} ${cat}</span>`;
}

/* cost null means the price is on the official page */
export function priceLabel(it) {
  if (it.cost === null) return 'See website';
  return it.cost ? euro(it.cost) : 'Free';
}

export function joinBtn(it, size = 'btn-sm') {
  if (isPast(it))
    return `<button type="button" class="btn ${size} btn-ghost" disabled>${ic('check', 14)} ${isJoined(it.id) ? 'Attended' : 'Ended'}</button>`;
  if (it.mine)
    return `<button type="button" class="btn ${size} on" data-a="open" data-id="${it.id}">${ic('star', 14)} Organiser</button>`;
  const full = it.max && going(it) >= it.max && !isJoined(it.id);
  return isJoined(it.id)
    ? `<button type="button" class="btn ${size} on" data-a="join" data-id="${it.id}" title="Leave">${ic('check', 14, '', 2.4)} ${it.real ? 'Planned' : 'Joined'}</button>`
    : `<button type="button" class="btn ${size} btn-primary" data-a="join" data-id="${it.id}" ${full ? 'disabled' : ''}>${full ? 'Full' : it.kind === 'event' ? 'Plan to go' : 'Join'}</button>`;
}

export function emptyState(icon, title, sub, btn) {
  return `<div class="empty"><div class="ei">${ic(icon, 24)}</div><b>${title}</b><span class="small">${sub}</span>${btn || ''}</div>`;
}

/* Official prices have a url; the others are our estimate. */
export function placePrice(p) {
  return p.cost ? (p.url ? '' : 'About ') + euro(p.cost) : 'Free';
}

/* Something in the calendar: an activity, a trip or a personal plan. */
export function evChip(x) {
  const action = { item: 'open', trip: 'trip', personal: 'personal' }[x.type];
  return `<button type="button" class="ev ev-${x.type}" data-a="${action}" data-id="${x.id}"><small>${x.time}</small><b>${esc(x.title)}</b></button>`;
}

export function connectBtn(s, small) {
  const st = S.connections[s.id];
  if (st === 'connected')
    return `<button type="button" class="btn ${small ? 'btn-sm btn-icon' : 'btn-sm'} btn-ghost" data-a="message" data-id="${s.id}" title="Message">${ic('msg', 15)}${small ? '' : ' Message'}</button>`;
  if (st === 'pending')
    return `<button type="button" class="btn btn-sm btn-ghost" disabled>${ic('clock', 14)}${small ? '' : ' Requested'}</button>`;
  return `<button type="button" class="btn btn-sm ${small ? 'btn-soft btn-icon' : 'btn-soft'}" data-a="connect" data-id="${s.id}" title="Connect">${ic('userPlus', 15)}${small ? '' : ' Connect'}</button>`;
}

/* A line in the lists of My Erasmus: picture or time, name, details and actions. */
export function listRow(i) {
  return `<div class="list-item">${cover(i.art)}<div class="grow"><button type="button" class="bold" data-a="open" data-id="${i.id}">${esc(i.title)}</button><span class="small muted">${whenStr(i)}, ${esc(i.loc)}, ${priceLabel(i).toLowerCase()}</span></div>
    <button type="button" class="btn btn-sm btn-ghost" data-a="complete" data-id="${i.id}">Done</button><button type="button" class="btn btn-sm btn-text btn-icon" data-a="join" data-id="${i.id}" aria-label="Leave ${esc(i.title)}">${ic('trash', 15)}</button></div>`;
}

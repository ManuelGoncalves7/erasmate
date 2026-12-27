/* Reusable cards, buttons and tags. */
import { cover } from './art.js';
import { ic } from './icons.js';
import { CAT_STYLE } from '../data/activities.js';

import { isPast, isJoined, going } from '../services/items.js';
import { S } from '../state/store.js';
import { relDay } from '../utils/dates.js';
import { esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

export function optCard(sel, attrs, icon, color, title, sub) {
  return `<button class="opt ${sel ? 'active' : ''}" ${attrs} aria-pressed="${sel}"><span class="tick">${ic('check', 13, '', 3)}</span>${icon ? `<span class="oi tag-${color}">${ic(icon, 20)}</span>` : ''}<span><b>${title}</b>${sub ? `<br><small>${sub}</small>` : ''}</span></button>`;
}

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
    return `<button class="btn ${size} btn-ghost" disabled>${ic('check', 14)} ${isJoined(it.id) ? 'Attended' : 'Ended'}</button>`;
  if (it.mine)
    return `<button class="btn ${size} on" data-a="open" data-id="${it.id}">${ic('star', 14)} Organiser</button>`;
  const full = it.max && going(it) >= it.max && !isJoined(it.id);
  return isJoined(it.id)
    ? `<button class="btn ${size} on" data-a="join" data-id="${it.id}" title="Leave">${ic('check', 14, '', 2.4)} ${it.real ? 'Planned' : 'Joined'}</button>`
    : `<button class="btn ${size} btn-primary" data-a="join" data-id="${it.id}" ${full ? 'disabled' : ''}>${full ? 'Full' : it.kind === 'event' ? 'Plan to go' : 'Join'}</button>`;
}

export function emptyState(icon, title, sub, btn) {
  return `<div class="empty"><div class="ei">${ic(icon, 24)}</div><b>${title}</b><span class="small">${sub}</span>${btn || ''}</div>`;
}

/* Official prices have a url; the others are our estimate. */
export function placePrice(p) {
  return p.cost ? (p.url ? '' : 'About ') + euro(p.cost) : 'Free';
}

export function evChip(x) {
  const cls = (CAT_STYLE[x.cat] || CAT_STYLE.Social)[1];
  const a =
    x.type === 'item'
      ? `data-a="open" data-id="${x.id}"`
      : x.type === 'trip'
        ? `data-a="trip" data-id="${x.id}"`
        : `data-a="personal" data-id="${x.id}"`;
  return `<button class="ev ${cls}" ${a}><b class="clamp2">${esc(x.title)}</b><small>${x.time}</small></button>`;
}

export function connectBtn(s, small) {
  const st = S.connections[s.id];
  if (st === 'connected')
    return `<button class="btn ${small ? 'btn-sm btn-icon' : 'btn-sm'} btn-ghost" data-a="message" data-id="${s.id}" title="Message">${ic('msg', 15)}${small ? '' : ' Message'}</button>`;
  if (st === 'pending')
    return `<button class="btn btn-sm btn-ghost" disabled>${ic('clock', 14)}${small ? '' : ' Requested'}</button>`;
  return `<button class="btn btn-sm ${small ? 'btn-soft btn-icon' : 'btn-soft'}" data-a="connect" data-id="${s.id}" title="Connect">${ic('userPlus', 15)}${small ? '' : ' Connect'}</button>`;
}

export function listRow(i) {
  return `<div class="list-item"><span class="time">${i.time}</span>${cover(i.art)}<div class="grow" style="min-width:0"><button class="bold ellipsis" style="display:block;text-align:left" data-a="open" data-id="${i.id}">${esc(i.title)}</button><div class="xs subtle ellipsis">${relDay(i.date)} · ${esc(i.loc)} · ${euro(i.cost)}</div></div>
    <button class="btn btn-sm btn-ghost" data-a="complete" data-id="${i.id}" title="Mark as completed">${ic('check', 14)}<span class="hide-sm"> Done</span></button><button class="btn btn-sm btn-text btn-icon" data-a="join" data-id="${i.id}" title="Remove from my plans">${ic('trash', 15)}</button></div>`;
}

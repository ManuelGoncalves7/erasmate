/* Reusable cards, buttons and tags. */
import { cover } from './art.js';
import { ic } from './icons.js';
import { CAT_STYLE } from '../data/activities.js';
import { INT } from '../data/interests.js';
import { isPast, isJoined, going, isSaved, whenStr, orgName } from '../services/items.js';
import { matchPct, sharedTags } from '../services/recommendations.js';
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

export function joinBtn(it, size = 'btn-sm') {
  if (isPast(it))
    return `<button class="btn ${size} btn-ghost" disabled>${ic('check', 14)} ${isJoined(it.id) ? 'Attended' : 'Ended'}</button>`;
  if (it.mine)
    return `<button class="btn ${size} on" data-a="open" data-id="${it.id}">${ic('star', 14)} Organiser</button>`;
  const full = it.max && going(it) >= it.max && !isJoined(it.id);
  return isJoined(it.id)
    ? `<button class="btn ${size} on" data-a="join" data-id="${it.id}" title="Leave">${ic('check', 14, '', 2.4)} Joined</button>`
    : `<button class="btn ${size} btn-primary" data-a="join" data-id="${it.id}" ${full ? 'disabled' : ''}>${full ? 'Full' : it.kind === 'event' ? 'Going' : 'Join activity'}</button>`;
}

export function actCard(it) {
  const pct = matchPct(it);
  return `<article class="card act hover-lift" data-a="open" data-id="${it.id}" tabindex="0">
    ${cover(it.art, '', `<div class="cover-tags">${catTag(it.cat, true)}<button class="save-fab ${isSaved(it.id) ? 'saved' : ''}" data-a="save" data-id="${it.id}" aria-label="Save" title="${isSaved(it.id) ? 'Saved' : 'Save'}">${ic('bookmark', 15)}</button></div>${it.emoji ? `<span class="emoji">${esc(it.emoji)}</span>` : ''}`)}
    <div class="act-body">
      ${
        pct
          ? `<span class="match">${ic('sparkles', 13)} ${pct}% match${
              sharedTags(it).length
                ? ' · ' +
                  sharedTags(it)
                    .slice(0, 2)
                    .map(t => INT[t].label.split(' ')[0])
                    .join(', ')
                : ''
            }</span>`
          : ''
      }
      <div class="act-title">${esc(it.title)}</div>
      <div class="meta">
        <span>${ic('calendar', 14)} ${whenStr(it)}</span>
        <span class="ellipsis">${ic('pin', 14)} <span class="ellipsis">${esc(it.loc)}</span></span>
        <span>${ic('users', 14)} ${going(it)} ${it.kind === 'event' ? 'going' : 'participants'} · by ${esc(orgName(it.org))}</span>
      </div>
      <p class="act-desc clamp2">${esc(it.desc)}</p>
      <div class="act-foot"><span class="price ${it.cost ? '' : 'free'}">${it.cost ? euro(it.cost) + '<span class="xs subtle">/person</span>' : 'Free'}</span><span class="grow"></span>${joinBtn(it)}</div>
    </div></article>`;
}

export function emptyState(icon, title, sub, btn) {
  return `<div class="empty"><div class="ei">${ic(icon, 24)}</div><b>${title}</b><span class="small">${sub}</span>${btn || ''}</div>`;
}

export function placeCard(p) {
  const saved = S.savedPlaces.includes(p.id);
  return `<article class="card act hover-lift" data-a="place" data-id="${p.id}" tabindex="0">
    ${cover(p.art, '', `<div class="cover-tags"><span class="tag tag-solid">${p.cat}</span><span class="tag tag-dark">${ic('clock', 12)} ${p.dur}</span></div>`)}
    <div class="act-body"><div class="act-title">${esc(p.name)}</div><p class="act-desc clamp2">${esc(p.desc)}</p>
      <div class="meta"><span>${ic('route', 14)} ${p.dist}</span></div>
      <div class="act-foot"><span class="price ${p.cost ? '' : 'free'}">${p.cost ? '~€' + p.cost : 'Free'}</span><span class="grow"></span>
      <button class="btn btn-sm ${saved ? 'on' : 'btn-ghost'}" data-a="save-place" data-id="${p.id}">${ic(saved ? 'check' : 'bookmark', 14)} ${saved ? 'Saved' : 'Save to my places'}</button></div></div></article>`;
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

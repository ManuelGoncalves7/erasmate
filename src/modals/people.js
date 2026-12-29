/* Student and group dialogs. */
import { art, cover } from '../components/art.js';
import { avatar, avStack } from '../components/avatar.js';
import { joinBtn } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { GROUPS } from '../data/community.js';
import { INT } from '../data/interests.js';
import { STU, STUDENTS } from '../data/students.js';
import { city, fill } from '../services/city.js';
import { allItems, whenStr } from '../services/items.js';
import { sharedWith, upcoming } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

export function personModal(id) {
  const s = STU[id],
    sh = sharedWith(s);
  const groups = GROUPS.filter(g => g.interests.some(i => s.interests.includes(i))).slice(0, 3);
  return `<div class="modal-cover cover" style="height:110px">${art(s.interests.includes('nature') ? 'mountain' : s.interests.includes('nightlife') ? 'night' : 'social')}<button type="button" class="close-fab" data-a="close" aria-label="Close">${ic('x', 18)}</button></div>
  <div class="modal-body" style="padding-top:0"><div style="margin-top:-44px">${avatar(s, 'av-xl')}</div>
    <div class="between mt-8" style="flex-wrap:wrap"><div><h2 style="font-size:22px">${s.name} ${s.last} <span class="cc-badge" style="vertical-align:middle">${s.cc}</span></h2><p class="small muted">${s.country} · ${s.uni} · Erasmus in ${esc(city())}</p></div>${s.online ? '<span class="tag tag-green">● Online</span>' : ''}</div>
    <p class="mt-12">${esc(s.bio)}</p>
    <h4 class="mt-16 subtle" style="text-transform:uppercase;letter-spacing:.05em;font-size:12px">Interests</h4>
    <div class="row-wrap mt-8">${s.interests.map(i => `<span class="tag ${sh.includes(i) ? 'tag-shared' : ''}">${ic(INT[i].icon, 12)} ${INT[i].label}</span>`).join('')}</div>
    ${sh.length ? `<p class="xs mt-8" style="color:var(--green-ink);font-weight:600">You share ${sh.length} interest${sh.length > 1 ? 's' : ''}: ${sh.map(i => INT[i].label.toLowerCase()).join(', ')}.</p>` : ''}
    <h4 class="mt-16 subtle" style="text-transform:uppercase;letter-spacing:.05em;font-size:12px">Wants to visit</h4>
    <div class="row-wrap mt-8">${s.wants.map(w => `<button type="button" class="chip" data-a="plan-dest" data-id="${w}">${ic('plane', 13)} ${w}</button>`).join('')}</div>
    <h4 class="mt-16 subtle" style="text-transform:uppercase;letter-spacing:.05em;font-size:12px">Active in</h4>
    <div class="row-wrap mt-8">${groups.map(g => `<span class="tag">${esc(fill(g.name))}</span>`).join('')}</div>
  </div>
  <div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="message" data-id="${s.id}">${ic('msg', 15)} Message</button>${S.connections[s.id] === 'connected' ? `<button type="button" class="btn on" disabled>${ic('check', 15)} Connected</button>` : S.connections[s.id] === 'pending' ? `<button type="button" class="btn btn-ghost" disabled>${ic('clock', 15)} Request sent</button>` : `<button type="button" class="btn btn-primary" data-a="connect" data-id="${s.id}">${ic('userPlus', 15)} Connect</button>`}</div>`;
}

export function groupModal(id) {
  const g = GROUPS.find(x => x.id === id),
    joined = S.groups.includes(g.id);
  const acts = upcoming(allItems())
    .filter(i => i.tags.some(t => g.interests.includes(t)))
    .slice(0, 3);
  const members = STUDENTS.filter(s => s.interests.some(i => g.interests.includes(i)));
  return `<div class="modal-cover cover" style="height:150px">${art(g.art)}<button type="button" class="close-fab" data-a="close" aria-label="Close">${ic('x', 18)}</button></div>
  <div class="modal-body"><h2 style="font-size:22px">${esc(fill(g.name))}</h2><p class="muted mt-4">${esc(g.desc)}</p>
    <div class="row mt-12">${avStack((joined ? ['me'] : []).concat(members), g.members + (joined ? 1 : 0), 6)}<span class="small muted">${(g.members + (joined ? 1 : 0)).toLocaleString()} members</span></div>
    <h4 class="mt-16 subtle" style="text-transform:uppercase;letter-spacing:.05em;font-size:12px">Upcoming in this group</h4>
    <div class="stack-sm mt-8">${acts.map(i => `<div class="low-act">${cover(i.art)}<div class="grow" style="min-width:0"><button type="button" class="bold small ellipsis" style="display:block;text-align:left" data-a="open" data-id="${i.id}">${esc(i.title)}</button><span class="xs subtle">${whenStr(i)} · ${euro(i.cost)}</span></div>${joinBtn(i)}</div>`).join('') || '<p class="small muted">No upcoming plans. Be the first to create one!</p>'}</div>
  </div>
  <div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="create">${ic('plus', 15)} Create activity</button><span class="grow"></span><button type="button" class="btn ${joined ? 'on' : 'btn-primary'}" data-a="join-group" data-id="${g.id}">${joined ? ic('check', 15) + ' Joined' : 'Join group'}</button></div>`;
}

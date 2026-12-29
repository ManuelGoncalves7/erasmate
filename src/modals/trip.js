/* Trip dialogs: details, travel group and invitations. */
import { art } from '../components/art.js';
import { avatar } from '../components/avatar.js';
import { ic } from '../components/icons.js';
import { mHead } from '../components/modal.js';
import { GROUP_SIZES } from '../data/options.js';
import { STU, STUDENTS } from '../data/students.js';
import { peopleRanked } from '../services/recommendations.js';
import { tripLink } from '../services/trip-link.js';
import { S } from '../state/store.js';
import { ui, invited } from '../state/ui.js';
import { iso, TODAY, fmtDate } from '../utils/dates.js';
import { esc } from '../utils/dom.js';

export function travelGroupModal() {
  const t = ui.trip;
  const cands = t.wanting.map(id => STU[id]).concat(STUDENTS.filter(s => !t.wanting.includes(s.id)));
  return `${mHead('Create a travel group', `Plan ${esc(t.dest)} together. We'll set up a group chat and add it to your planner.`)}
  <form data-form="tgroup" novalidate><div class="modal-body"><div class="form-grid">
    <div class="field full"><label for="tgName">Group name *</label><input class="input" id="tgName" name="name" value="${esc(t.dest)} ${t.days > 1 ? 'weekend' : 'day'} crew" maxlength="50" autofocus></div>
    <div class="field"><label for="tgDate">Date *</label><input class="input" type="date" id="tgDate" name="date" value="${t.date}" min="${iso(TODAY)}"></div>
    <div class="field"><label for="tgSize">Group size</label><select class="select" id="tgSize" name="size">${GROUP_SIZES.slice(
      0,
      3,
    )
      .map(g => `<option ${S.profile.group === g[0] ? 'selected' : ''}>${g[1]} (${g[2]})</option>`)
      .join('')}</select></div>
    <div class="field full"><span class="label">Invite students</span><div class="stack-sm" style="gap:6px;max-height:220px;overflow:auto">${cands.map((s, i) => `<label class="row" style="padding:8px 10px;border:1px solid var(--border);border-radius:12px;cursor:pointer"><input type="checkbox" name="inv" value="${s.id}" ${i < 2 ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--blue)">${avatar(s, 'av-sm')}<span class="grow"><b class="small">${s.name}</b> <span class="xs subtle">${s.country}</span>${t.wanting.includes(s.id) ? ` <span class="tag tag-teal" style="height:20px;font-size:12px">wants to go</span>` : ''}</span></label>`).join('')}</div></div>
    <div class="field full"><label for="tgMsg">Message (optional)</label><input class="input" id="tgMsg" name="msg" placeholder="Hey! Want to join me in ${esc(t.dest)}?"></div>
  </div></div>
  <div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="close">Cancel</button><button type="submit" class="btn btn-blue">${ic('users', 15)} Create group</button></div></form>`;
}

export function inviteModal() {
  const t = ui.trip,
    link = esc(tripLink(t));
  return `${mHead('Invite friends', `Share your ${esc(t.dest)} trip with friends.`)}
  <div class="modal-body"><span class="label">Link to this trip</span><div class="row mt-8"><input class="input" readonly value="${link}" id="inviteLink"><button type="button" class="btn btn-ghost" data-a="copy" data-v="${link}">${ic('copy', 15)} Copy</button></div>
    <div class="divider"></div><span class="label">Your connections & matches</span>
    <div class="stack-sm mt-8" style="gap:0">${peopleRanked()
      .slice(0, 6)
      .map(
        s =>
          `<div class="mini-person">${avatar(s, 'av-sm')}<div class="grow"><b class="small">${s.name}</b><div class="xs subtle">${s.country}</div></div><button type="button" class="btn btn-sm ${invited.has(s.id) ? 'on' : 'btn-soft'}" data-a="invite-one" data-id="${s.id}">${invited.has(s.id) ? ic('check', 14) + ' Invited' : 'Invite'}</button></div>`,
      )
      .join('')}</div></div>
  <div class="modal-foot"><button type="button" class="btn btn-primary" data-a="close">Done</button></div>`;
}

export function tripModal(id) {
  const t = S.trips.find(x => x.id === id);
  if (!t) return mHead('Trip not found');
  return `<div class="modal-cover cover" style="height:150px">${art(t.art)}<button type="button" class="close-fab" data-a="close" aria-label="Close">${ic('x', 18)}</button></div>
  <div class="modal-body"><div class="row-wrap"><span class="tag tag-teal">${ic('plane', 12)} ${t.durLabel}</span><span class="tag">${t.styleLabel}</span>${t.group ? `<span class="tag tag-green">${esc(t.group)}</span>` : ''}</div>
    <h2 class="mt-12" style="font-size:22px">${esc(t.dest)}</h2><p class="muted">${fmtDate(t.date, true)} · Estimated €${t.costs.total}</p>
    ${t.itinerary.map((d, i) => `<h4 class="mt-16">Day ${i + 1} · ${d.label}</h4><div class="stack-sm mt-8" style="gap:4px">${d.items.map(x => `<div class="row small"><b style="width:46px;font-variant-numeric:tabular-nums">${x.time}</b><span class="grow">${esc(x.t)}</span><span class="subtle">${x.kind === 'act' ? (x.c ? '€' + x.c : 'Free') : ''}</span></div>`).join('')}</div>`).join('')}
    <div class="divider"></div><div class="breakdown"><div><span class="muted">Transport</span><span>€${t.costs.transport}</span></div><div><span class="muted">Accommodation</span><span>€${t.costs.stay}</span></div><div><span class="muted">Food</span><span>€${t.costs.food}</span></div><div><span class="muted">Activities</span><span>€${t.costs.activities}</span></div><div class="total"><span>Total</span><span>€${t.costs.total}</span></div></div>
  </div><div class="modal-foot"><button type="button" class="btn btn-danger" data-a="del-trip" data-id="${t.id}">${ic('trash', 15)} Remove</button><span class="grow"></span><button type="button" class="btn btn-ghost" data-a="trip-ics" data-id="${t.id}">${ic('calPlus', 15)} Add to calendar</button><button type="button" class="btn btn-primary" data-a="close">Close</button></div>`;
}

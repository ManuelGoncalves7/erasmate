/* Activity and place dialogs. */
import { art } from '../components/art.js';
import { avatar, avStack } from '../components/avatar.js';
import { catTag, joinBtn, placePrice, priceLabel } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { photoCredit } from '../components/photo-credit.js';
import { mHead } from '../components/modal.js';
import { STU } from '../data/students.js';
import { placesFor, city } from '../services/city.js';
import { item, participantsFor, going, isPast, orgName, isJoined, isSaved } from '../services/items.js';
import { matchPct } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { fmtDate, iso, TODAY, addDays } from '../utils/dates.js';
import { esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

/* Real events: no invented participants, only the way to the official page. */
function officialNote(it) {
  return `<div class="note info mt-16">${ic('info', 16)}<span>This is a real event. The date was checked in December 2026. See tickets and changes on the <a href="${esc(it.url)}" target="_blank" rel="noopener">official site</a>.</span></div>`;
}

function peopleSection(it) {
  const org = STU[it.org],
    ppl = participantsFor(it, 8);
  const spots = it.max ? Math.max(0, it.max - going(it)) : null;
  return `<div class="divider"></div>
    <h4 class="subtle" style="text-transform:uppercase;letter-spacing:.05em;font-size:12px">Organiser</h4>
    <div class="row mt-8">${org ? avatar(org) : it.mine ? avatar('me') : `<span class="av" style="background:var(--navy)">${ic('flag', 16)}</span>`}
      <div class="grow"><b>${esc(orgName(it.org))}</b><div class="xs subtle">${org ? org.country + ' · ' + org.uni : it.mine ? 'You organised this' : 'Verified organiser'}</div></div>
      ${org ? `<button type="button" class="btn btn-sm btn-ghost" data-a="message" data-id="${org.id}">${ic('msg', 14)} Message</button>` : ''}</div>
    <div class="divider"></div>
    <div class="between"><h4 class="subtle" style="text-transform:uppercase;letter-spacing:.05em;font-size:12px">Participants</h4><span class="small muted">${going(it)} ${it.max ? 'of ' + it.max : ''} going${spots !== null && !isPast(it) ? ` · <b style="color:${spots <= 2 ? 'var(--rose-ink)' : 'var(--green-ink)'}">${spots} spot${spots === 1 ? '' : 's'} left</b>` : ''}</span></div>
    <div class="row mt-8">${avStack((isJoined(it.id) ? ['me'] : []).concat(ppl), going(it), 7)}<span class="small muted">${ppl
      .slice(0, 2)
      .map(p => p.name)
      .join(', ')}${going(it) > 2 ? ' and others' : ''}</span></div>
    ${it.max ? `<div class="progress mt-12"><span style="width:${Math.min(100, (going(it) / it.max) * 100)}%;background:var(--green)"></span></div>` : ''}`;
}

/* Item detail modal */
export function itemModal(id) {
  const it = item(id);
  if (!it) return mHead('Not found');
  return `<div class="modal-cover cover">${art(it.art)}${it.emoji ? `<span class="emoji">${esc(it.emoji)}</span>` : ''}<button type="button" class="close-fab" data-a="close" aria-label="Close">${ic('x', 18)}</button></div>
  <div class="modal-body">
    <div class="row-wrap">${catTag(it.cat)}${it.kind === 'event' ? '<span class="tag">Event</span>' : ''}${matchPct(it) ? `<span class="tag tag-green">${matchPct(it)}% match</span>` : ''}${isPast(it) ? '<span class="tag">Past</span>' : ''}</div>
    <h2 class="mt-12" style="font-size:22px">${esc(it.title)}</h2>
    <p class="muted mt-8">${esc(it.desc)}</p>
    <div class="info-grid mt-16">
      <div class="info">${ic('calendar', 18)}<div><small>Date</small><b>${it.end && it.end !== it.date ? `${fmtDate(it.date)} to ${fmtDate(it.end)}` : fmtDate(it.date, true)}</b></div></div>
      <div class="info">${ic('clock', 18)}<div><small>Time</small><b>${it.time}</b></div></div>
      <div class="info">${ic('pin', 18)}<div><small>Location</small><b>${esc(it.loc)}</b></div></div>
      <div class="info">${ic('euro', 18)}<div><small>Estimated cost</small><b>${priceLabel(it)}${it.cost ? ' per person' : ''}</b></div></div>
    </div>
    ${it.real ? officialNote(it) : peopleSection(it)}
    ${
      it.breakdown || it.cost
        ? `<div class="divider"></div><h4 class="subtle" style="text-transform:uppercase;letter-spacing:.05em;font-size:12px;margin-bottom:10px">Cost breakdown</h4>
      <div class="breakdown">${(it.breakdown || [['Contribution per person', it.cost]]).map(([k, v]) => `<div><span class="muted">${esc(k)}</span><span>${euro(v)}</span></div>`).join('')}<div class="total"><span>Total per person</span><span>${euro(it.cost)}</span></div></div>
      <p class="xs subtle mt-8">Example cost. The organiser confirms the final price.</p>`
        : ''
    }
  </div>
  <div class="modal-foot">
    <button type="button" class="btn btn-ghost ${isSaved(it.id) ? 'saved' : ''}" data-a="save" data-id="${it.id}">${ic('bookmark', 15)} ${isSaved(it.id) ? 'Saved' : 'Save'}</button>
    <button type="button" class="btn btn-ghost" data-a="ics" data-id="${it.id}">${ic('calPlus', 15)} Add to calendar</button>
    <span class="grow"></span>${joinBtn(it, '')}
  </div>`;
}

export function placeModal(id) {
  const p = placesFor(city()).find(x => x.id === id);
  if (!p) return mHead('Not found');
  const saved = S.savedPlaces.includes(p.id);
  return `<div class="modal-cover cover">${art(p.art)}<button type="button" class="close-fab" data-a="close" aria-label="Close">${ic('x', 18)}</button></div>
  <div class="modal-body"><div class="row-wrap"><span class="tag tag-blue">${p.cat}</span><span class="tag">${esc(city())}</span></div>
    <h2 class="mt-12" style="font-size:22px">${esc(p.name)}</h2><p class="muted mt-8">${esc(p.desc)}</p>
    <div class="info-grid mt-16">
      <div class="info">${ic('euro', 18)}<div><small>Cost</small><b>${placePrice(p)}</b></div></div>
      <div class="info">${ic('clock', 18)}<div><small>Suggested time</small><b>${p.dur}</b></div></div>
      <div class="info">${ic('route', 18)}<div><small>Getting there</small><b>${p.dist}</b></div></div>
    </div>
    <div class="note info mt-16">${ic('info', 16)}<span>${p.url ? `Price ${esc(p.note)}, checked in December 2026. <a href="${esc(p.url)}" target="_blank" rel="noopener">Official site</a>` : 'Costs and travel times without a source are our estimates.'}</span></div>
    ${photoCredit(p.art) ? `<p class="small muted photo-credit mt-12">${photoCredit(p.art)}</p>` : ''}
  </div>
  <div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="place-plan" data-id="${p.id}">${ic('users', 15)} Find people to go with</button><span class="grow"></span>
    <button type="button" class="btn ${saved ? 'on' : 'btn-primary'}" data-a="save-place" data-id="${p.id}">${ic(saved ? 'check' : 'bookmark', 15)} ${saved ? 'Saved to my places' : 'Save to my places'}</button></div>`;
}

export const ART_CHOICES = [
  'social',
  'football',
  'padel',
  'food',
  'party',
  'museum',
  'hike',
  'coffee',
  'games',
  'music',
  'park',
  'city',
];

export function createModal() {
  return `${mHead('Create an activity', 'It will appear in the community feed and in Discover.')}
  <form data-form="create" novalidate><div class="modal-body"><div class="form-grid">
    <div class="field full"><label for="cName">Activity name *</label><input class="input" id="cName" name="title" maxlength="60" placeholder="e.g. Sunday volleyball by the river" autofocus></div>
    <div class="field full"><label for="cDesc">Description</label><textarea class="textarea" id="cDesc" name="desc" maxlength="300" placeholder="What's the plan? Who is it for?"></textarea></div>
    <div class="field"><label for="cCat">Category</label><select class="select" id="cCat" name="cat">${['Social', 'Sports', 'Food', 'Culture', 'Outdoor', 'Nightlife'].map(c => `<option>${c}</option>`).join('')}</select></div>
    <div class="field"><label for="cLoc">Location *</label><input class="input" id="cLoc" name="loc" placeholder="Where do you meet?"></div>
    <div class="field"><label for="cDate">Date *</label><input class="input" type="date" id="cDate" name="date" min="${iso(TODAY)}" value="${iso(addDays(TODAY, 2))}"></div>
    <div class="field"><label for="cTime">Time *</label><input class="input" type="time" id="cTime" name="time" value="18:00"></div>
    <div class="field"><label for="cCost">Estimated cost per person (€)</label><input class="input" type="number" id="cCost" name="cost" min="0" max="500" step="0.5" value="0"></div>
    <div class="field"><label for="cMax">Maximum participants</label><input class="input" type="number" id="cMax" name="max" min="2" max="500" value="10"></div>
    <div class="field full"><span class="label">Cover image</span><div class="row-wrap" id="artPick">${ART_CHOICES.map((a, i) => `<button type="button" class="cover" data-a="pick-art" data-v="${a}" style="width:58px;height:42px;border-radius:9px;border:2px solid ${i === 0 ? 'var(--blue)' : 'transparent'}" aria-label="${a}">${art(a)}</button>`).join('')}</div><input type="hidden" name="art" value="${ART_CHOICES[0]}"></div>
    <div class="field"><label for="cEmoji">Optional emoji</label><input class="input" id="cEmoji" name="emoji" maxlength="4" placeholder="e.g. 🏐"></div>
  </div></div>
  <div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="close">Cancel</button><button type="submit" class="btn btn-blue">${ic('plus', 15)} Publish activity</button></div></form>`;
}

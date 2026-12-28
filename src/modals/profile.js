/* Profile, city and personal plan dialogs. */
import { cityPicker } from '../components/city-picker.js';
import { ic } from '../components/icons.js';
import { photoCredit } from '../components/photo-credit.js';
import { mHead } from '../components/modal.js';
import { PHOTO_CREDITS } from '../data/photo-credits.js';
import { PLACES } from '../data/places.js';
import { CITIES } from '../data/cities.js';
import { city } from '../services/city.js';
import { S } from '../state/store.js';
import { iso, TODAY, fmtDate } from '../utils/dates.js';
import { esc } from '../utils/dom.js';

export function cityModal() {
  return `${mHead('Change destination', 'Places, events and trip ideas will update for your new city.')}
  <div class="modal-body">${cityPicker(city(), 'set-city')}
    <form data-form="other-city" class="form-grid mt-16"><div class="field"><label>Other city</label><input class="input" name="city" placeholder="e.g. Lyon" value="${CITIES[city()] ? '' : esc(city())}"></div><div class="field"><label>Country</label><input class="input" name="country" placeholder="e.g. France" value="${CITIES[city()] ? '' : esc(S.profile.country)}"></div><div class="full"><button class="btn btn-ghost" type="submit">Use this city</button></div></form>
  </div>`;
}

export function editProfileModal() {
  const p = S.profile;
  return `${mHead('Edit profile')}<form data-form="profile" novalidate><div class="modal-body"><div class="form-grid">
    <div class="field"><label>First name *</label><input class="input" name="name" value="${esc(p.name)}" maxlength="30" autofocus></div>
    <div class="field"><label>Field of study</label><input class="input" name="study" value="${esc(p.study || '')}" maxlength="50"></div>
    <div class="field full"><label>Home university</label><input class="input" name="homeUni" value="${esc(p.homeUni)}" maxlength="60"></div>
    <div class="field full"><label>Bio</label><textarea class="textarea" name="bio" maxlength="240">${esc(p.bio)}</textarea><span class="hint">Shown to students you connect with.</span></div>
  </div></div><div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="close">Cancel</button><button class="btn btn-primary" type="submit">Save changes</button></div></form>`;
}

export function personalModal(date) {
  return `${mHead('Add a personal plan', 'Only visible in your planner.')}<form data-form="personal" novalidate><div class="modal-body"><div class="form-grid">
    <div class="field full"><label>What?</label><input class="input" name="title" placeholder="e.g. Gym, study session, call home" maxlength="50" autofocus></div>
    <div class="field"><label>Date</label><input class="input" type="date" name="date" value="${date || iso(TODAY)}" min="${iso(TODAY)}"></div>
    <div class="field"><label>Time</label><input class="input" type="time" name="time" value="10:00"></div>
  </div></div><div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="close">Cancel</button><button class="btn btn-primary" type="submit">Add to planner</button></div></form>`;
}

export function personalView(id) {
  const p = S.personal.find(x => x.id === id);
  return `${mHead(esc(p.title), 'Personal plan')}<div class="modal-body"><div class="info-grid"><div class="info">${ic('calendar', 18)}<div><small>Date</small><b>${fmtDate(p.date, true)}</b></div></div><div class="info">${ic('clock', 18)}<div><small>Time</small><b>${p.time}</b></div></div></div><p class="small muted mt-12">Only you can see personal plans.</p></div>
  <div class="modal-foot"><button type="button" class="btn btn-danger" data-a="del-personal" data-id="${p.id}">${ic('trash', 15)} Remove</button><button type="button" class="btn btn-primary" data-a="close">Close</button></div>`;
}

export function creditsModal() {
  const names = Object.fromEntries(
    Object.values(PLACES)
      .flat()
      .map(p => [p.art, p.name]),
  );
  const label = art =>
    names[art] ||
    art
      .replace(/^(city|bg)-/, '')
      .replace(/-/g, ' ')
      .replace(/^./, c => c.toUpperCase());
  return `${mHead('Photo credits', 'Photos without a name here come from Unsplash.')}
  <div class="modal-body"><ul class="credits">${Object.keys(PHOTO_CREDITS)
    .map(
      art => `<li><b>${esc(label(art))}</b><span class="small photo-credit">${photoCredit(art)}</span></li>`,
    )
    .join('')}</ul></div>`;
}

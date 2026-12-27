/* Click handlers, one per data-a attribute. General: navigation, dialogs, notifications, saving and calendar. */
import { toggleJoin, toggleSave } from './activities.js';
import { setCity } from './city.js';
import { downloadFile } from './share.js';
import { go, refresh } from '../app/router.js';
import { closeModal, CONFIRM_FN, openModal } from '../components/modal.js';
import { renderNotifs } from '../components/notifications.js';
import { renderTopbar } from '../components/shell.js';
import { TOAST_ACTIONS, toast } from '../components/toast.js';
import { itemModal, placeModal } from '../modals/activity.js';
import { personModal, groupModal } from '../modals/people.js';
import { cityModal, personalView } from '../modals/profile.js';
import { tripModal } from '../modals/trip.js';
import { openOnboarding } from '../pages/onboarding.js';
import { icsFor } from '../services/calendar.js';
import { placesFor, city } from '../services/city.js';
import { item, isJoined, isSaved } from '../services/items.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { $ } from '../utils/dom.js';

export const generalActions = {
  nav: el => {
    closeModal();
    go(el.dataset.to);
  },
  skip: () => $('#view').focus(),
  close: () => closeModal(),
  'confirm-ok': () => {
    const f = CONFIRM_FN;
    closeModal();
    f && f();
  },
  'toast-act': el => {
    const f = TOAST_ACTIONS[el.dataset.id];
    f && f();
    el.closest('.toast')?.remove();
  },
  onboard: () => openOnboarding(1),
  city: () => openModal(cityModal, { size: 'lg' }),
  'set-city': el => setCity(el.dataset.v),
  notifs: () => renderNotifs(),
  'notifs-read': () => {
    S.notifs.forEach(n => (n.read = true));
    save();
    renderTopbar();
    renderNotifs();
  },
  notif: el => {
    const n = S.notifs.find(x => x.id === el.dataset.id);
    n.read = true;
    save();
    renderTopbar();
    const [k, v] = n.to || [];
    if (k === 'open') openModal(() => itemModal(v));
    else if (k === 'nav') go(v);
    else if (k === 'person') openModal(() => personModal(v));
  },
  open: el => openModal(() => itemModal(el.dataset.id)),
  place: el => openModal(() => placeModal(el.dataset.id)),
  person: el => openModal(() => personModal(el.dataset.id)),
  group: el => openModal(() => groupModal(el.dataset.id)),
  trip: el => openModal(() => tripModal(el.dataset.id)),
  personal: el => openModal(() => personalView(el.dataset.id)),
  join: el => toggleJoin(el.dataset.id),
  save: el => toggleSave(el.dataset.id),
  ics: el => {
    const it = item(el.dataset.id);
    if (
      downloadFile(
        it.title.replace(/[^\w]+/g, '-') + '.ics',
        icsFor(it.title, it.date, it.time, 2, it.loc, it.desc),
        'text/calendar',
      )
    )
      toast('Calendar file downloaded (.ics). Open it to add to your calendar.');
    if (!isJoined(it.id) && !isSaved(it.id)) {
      S.saved.push(it.id);
      save();
      refresh();
    }
  },
  'trip-ics': el => {
    const t = S.trips.find(x => x.id === el.dataset.id);
    downloadFile(
      t.dest.replace(/\s+/g, '-') + '-trip.ics',
      icsFor(
        'Trip to ' + t.dest,
        t.date,
        t.itinerary[0].items[0].time,
        t.days * 24 - 14,
        t.dest,
        'ERASMATE trip · est. €' + t.costs.total,
      ),
      'text/calendar',
    );
    toast('Trip added as a calendar file (.ics).');
  },
  'save-place': el => {
    const id = el.dataset.id,
      on = S.savedPlaces.includes(id);
    S.savedPlaces = on ? S.savedPlaces.filter(x => x !== id) : S.savedPlaces.concat(id);
    save();
    refresh();
    toast(on ? 'Removed from your places.' : 'Saved to my places.', on ? 'info' : 'ok');
  },
  'place-plan': el => {
    const p = placesFor(city()).find(x => x.id === el.dataset.id);
    closeModal();
    ui.com.tab = 'feed';
    go('community');
    setTimeout(() => {
      const i = $('[data-form="quickpost"] input');
      if (i) {
        i.value = `Anyone want to visit ${p.name} this weekend?`;
        i.focus();
      }
    }, 120);
  },
};

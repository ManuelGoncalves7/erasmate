/* Click handlers, one per data-a attribute. Travel planner. */
import { openConvo } from './chat.js';
import { copyText } from './share.js';
import { render, go, refresh } from '../app/router.js';
import { closeModal, openModal, refreshModal } from '../components/modal.js';
import { toast } from '../components/toast.js';
import { STU } from '../data/students.js';
import { travelGroupModal, inviteModal } from '../modals/trip.js';
import { runGenerate } from '../pages/planner.js';
import { tripSig } from '../services/travel.js';
import { S, save } from '../state/store.js';
import { ui, invited } from '../state/ui.js';
import { fmtDate } from '../utils/dates.js';
import { esc } from '../utils/dom.js';
import { keepFocus } from '../utils/focus.js';
import { uid } from '../utils/helpers.js';

export const plannerActions = {
  'plan-set': el => {
    const { f, v, multi } = el.dataset,
      p = ui.plan;
    if (multi) p[f] = p[f].includes(v) ? p[f].filter(x => x !== v) : p[f].concat(v);
    else p[f] = v;
    ui.trip = null; // the page builds the new plan
    keepFocus(() => render(true));
  },
  generate: () => runGenerate(),
  'save-trip': () => {
    const t = ui.trip,
      sig = tripSig(t),
      ex = S.trips.find(x => x.sig === sig);
    if (ex) {
      S.trips = S.trips.filter(x => x !== ex);
      toast('Trip removed from your planner.', 'info');
    } else {
      S.trips.push({ ...t, sig });
      toast(`${esc(t.dest)} saved to My Erasmus.`, 'ok', { label: 'View', fn: () => go('myerasmus') });
    }
    save();
    keepFocus(() => render(true));
  },
  'del-trip': el => {
    const t = S.trips.find(x => x.id === el.dataset.id);
    S.trips = S.trips.filter(x => x.id !== el.dataset.id);
    save();
    closeModal();
    refresh();
    toast(
      `Removed ${esc(t ? t.dest : 'trip')}.`,
      'info',
      t
        ? {
            label: 'Undo',
            fn: () => {
              S.trips.push(t);
              save();
              refresh();
            },
          }
        : null,
    );
  },
  'join-trip-group': el => {
    const k = el.dataset.id,
      t = ui.trip;
    if (S.tripGroups.includes(k)) {
      S.tripGroups = S.tripGroups.filter(x => x !== k);
      toast('You left the group.', 'info');
    } else {
      S.tripGroups.push(k);
      const lead = STU[t.wanting[0]];
      const conv = {
        id: uid('c'),
        group: `${k} trip with ${lead.name}`,
        members: t.wanting,
        unread: true,
        msgs: [
          {
            me: false,
            who: lead.name,
            text: `Welcome ${S.profile.name}! We're aiming for ${fmtDate(t.date)}. Hostel options coming soon 🙌`,
            ts: Date.now(),
          },
        ],
      };
      S.convos.push(conv);
      if (!S.trips.some(x => x.sig === tripSig(t)))
        S.trips.push({ ...t, sig: tripSig(t), group: conv.group });
      toast(`You joined ${lead.name}'s ${esc(k)} group. Trip saved to your planner.`, 'ok', {
        label: 'Chat',
        fn: () => openConvo(conv.id),
      });
    }
    save();
    keepFocus(() => render(true));
  },
  'create-travel-group': () => openModal(travelGroupModal, { live: false }),
  invite: () => openModal(inviteModal),
  'invite-one': el => {
    invited.add(el.dataset.id);
    refreshModal();
    toast(`Invite sent to ${STU[el.dataset.id].name}.`);
  },
  copy: el => copyText(el.dataset.v),
};

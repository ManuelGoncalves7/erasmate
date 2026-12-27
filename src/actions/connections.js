/* Connections between students. */
import { ensureConvo, openConvo } from './chat.js';
import { refresh } from '../app/router.js';
import { pushNotif } from '../components/notifications.js';
import { toast } from '../components/toast.js';
import { INT } from '../data/interests.js';
import { STU } from '../data/students.js';
import { sharedWith } from '../services/recommendations.js';
import { S, save } from '../state/store.js';

export function connect(id) {
  S.connections[id] = 'pending';
  save();
  refresh();
  toast(`Connection request sent to ${STU[id].name}.`);
  scheduleAccept(id);
}

export function scheduleAccept(id) {
  setTimeout(() => {
    if (S.connections[id] !== 'pending') return;
    S.connections[id] = 'connected';
    const c = ensureConvo(id);
    c.msgs.push({
      me: false,
      text: `Hey ${S.profile.name}! Nice to connect 😊 ${sharedWith(STU[id]).length ? 'Looks like we both like ' + INT[sharedWith(STU[id])[0]].label.toLowerCase() + '!' : ''}`,
      ts: Date.now(),
    });
    c.unread = true;
    pushNotif(`<b>${STU[id].name}</b> accepted your connection request.`, 'userPlus', 'green', [
      'person',
      id,
    ]);
    save();
    refresh();
    toast(`${STU[id].name} accepted your request!`, 'ok', { label: 'Message', fn: () => openConvo(c.id) });
  }, 2600);
}

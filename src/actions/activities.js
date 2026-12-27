/* Joining and saving activities. */
import { refresh, go } from '../app/router.js';
import { closeModal } from '../components/modal.js';
import { pushNotif } from '../components/notifications.js';
import { toast } from '../components/toast.js';
import { STU } from '../data/students.js';
import { item, isJoined, isSaved } from '../services/items.js';
import { S, save } from '../state/store.js';
import { esc } from '../utils/dom.js';

export function toggleJoin(id) {
  const it = item(id);
  if (!it) return;
  if (isJoined(id)) {
    S.joined = S.joined.filter(x => x !== id);
    S.completed = S.completed.filter(x => x !== id);
    toast(`You left “${esc(it.title)}”.`, 'info', {
      label: 'Undo',
      fn: () => {
        S.joined.push(id);
        save();
        refresh();
      },
    });
  } else {
    S.joined.push(id);
    toast(`You're in! “${esc(it.title)}” was added to My Erasmus.`, 'ok', {
      label: 'View',
      fn: () => {
        closeModal();
        go('myerasmus');
      },
    });
    if (STU[it.org])
      setTimeout(
        () =>
          pushNotif(`<b>${STU[it.org].name}</b> welcomed you to <b>${esc(it.title)}</b>.`, 'users', 'green', [
            'open',
            id,
          ]),
        1500,
      );
  }
  save();
  refresh();
}

export function toggleSave(id) {
  const it = item(id);
  if (isSaved(id)) {
    S.saved = S.saved.filter(x => x !== id);
    toast('Removed from saved.', 'info');
  } else {
    S.saved.push(id);
    toast(`Saved “${esc(it.title)}”.`);
  }
  save();
  refresh();
}

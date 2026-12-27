/* Click handlers, one per data-a attribute. My Erasmus. */
import { refresh } from '../app/router.js';
import { openModal, closeModal } from '../components/modal.js';
import { toast } from '../components/toast.js';
import { personalModal } from '../modals/profile.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';

export const myerasmusActions = {
  week: el => {
    const v = +el.dataset.v;
    ui.my.weekOffset = v === 0 ? 0 : ui.my.weekOffset + v;
    refresh();
  },
  'my-view': el => {
    ui.my.view = el.dataset.v;
    refresh();
  },
  'my-tab': el => {
    ui.my.tab = el.dataset.v;
    refresh();
  },
  complete: el => {
    const id = el.dataset.id;
    if (!S.completed.includes(id)) S.completed.push(id);
    save();
    refresh();
    toast('Marked as completed. Nice!', 'ok', {
      label: 'Undo',
      fn: () => {
        S.completed = S.completed.filter(x => x !== id);
        save();
        refresh();
      },
    });
  },
  'add-personal': el => openModal(() => personalModal(el.dataset.v), { live: false }),
  'del-personal': el => {
    S.personal = S.personal.filter(x => x.id !== el.dataset.id);
    save();
    closeModal();
    refresh();
    toast('Personal plan removed.', 'info');
  },
};

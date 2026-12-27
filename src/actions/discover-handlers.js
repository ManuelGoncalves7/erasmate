/* Click handlers, one per data-a attribute. Discover page. */
import { refresh } from '../app/router.js';
import { openModal } from '../components/modal.js';
import { createModal } from '../modals/activity.js';
import { ui } from '../state/ui.js';
import { $$ } from '../utils/dom.js';

export const discoverActions = {
  'disc-tab': el => {
    ui.disc.tab = el.dataset.v;
    refresh();
  },
  'disc-cat': el => {
    ui.disc.cat = el.dataset.v;
    refresh();
  },
  'ev-range': el => {
    ui.disc.evRange = el.dataset.v;
    refresh();
  },
  'place-cat': el => {
    ui.disc.placeCat = el.dataset.v;
    refresh();
  },
  create: () => openModal(createModal, { live: false }),
  'pick-art': el => {
    $$('#artPick .cover').forEach(b => (b.style.borderColor = 'transparent'));
    el.style.borderColor = 'var(--blue)';
    el.closest('form').elements.art.value = el.dataset.v;
  },
};

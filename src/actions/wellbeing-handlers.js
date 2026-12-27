/* Click handlers, one per data-a attribute. Well-being. */
import { refresh, go } from '../app/router.js';
import { toast } from '../components/toast.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { pick } from '../utils/helpers.js';

export const wellbeingActions = {
  goal: el => {
    const g = S.goals.find(x => x.id === el.dataset.id);
    g.done = !g.done;
    save();
    refresh();
    if (g.done)
      toast(
        pick([
          'Nice one. Small steps matter.',
          'Goal complete — well done!',
          'Ticked off. Be proud of that.',
        ]),
      );
  },
  'del-goal': el => {
    S.goals = S.goals.filter(x => x.id !== el.dataset.id);
    save();
    refresh();
  },
  'wb-go': el => {
    const [k, v] = el.dataset.v.split(':');
    if (k === 'nav') {
      if (v === 'discover') {
        ui.disc.tab = 'activities';
        ui.disc.cat = 'Social';
      }
      go(v);
    } else if (k === 'com') {
      ui.com.tab = v;
      go('community');
    } else document.getElementById(v)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
};

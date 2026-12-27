/* Click handlers, one per data-a attribute. Dashboard. */
import { refresh, go } from '../app/router.js';
import { closeModal } from '../components/modal.js';
import { toast } from '../components/toast.js';
import { runGenerate } from '../pages/planner.js';
import { monthlyBudget } from '../services/budget.js';
import { bestTrips, defaultPlan } from '../services/travel.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { iso, TODAY } from '../utils/dates.js';
import { $ } from '../utils/dom.js';

export const dashboardActions = {
  mood: el => {
    const k = el.dataset.v,
      first = !S.moods[iso(TODAY)];
    S.moods[iso(TODAY)] = k;
    save();
    refresh();
    toast(first ? 'Check-in saved privately. Thanks for taking a moment.' : 'Check-in updated.', 'ok');
  },
  'hero-next': () => {
    ui.heroIdx++;
    refresh();
  },
  'explore-trip': el => {
    const key = el.dataset.id,
      best = bestTrips().find(t => t.key === key);
    const mb = monthlyBudget();
    ui.plan = {
      ...defaultPlan(),
      dest: key,
      dur: best ? (best.days === 1 ? 'day' : 'weekend') : 'weekend',
      budget: mb <= 100 ? 'u50' : mb <= 350 ? '50-100' : '100-200',
    };
    ui.trip = null;
    go('planner');
    setTimeout(() => runGenerate(), 150);
  },
  'plan-dest': el => {
    closeModal();
    $('#searchResults')?.classList.remove('open');
    ui.plan = { ...(ui.plan || defaultPlan()), dest: el.dataset.id };
    ui.trip = null;
    go('planner');
    setTimeout(() => runGenerate(), 60);
  },
};

/* Opens the trip from a shared link. */
import { runGenerate } from '../pages/planner.js';
import { render } from '../app/router.js';
import { defaultPlan } from '../services/travel.js';
import { planFromHash } from '../services/trip-link.js';
import { ui } from '../state/ui.js';

/* Returns true when the address contained a trip. */
export function openSharedTrip() {
  const plan = planFromHash(location.hash, defaultPlan());
  if (!plan) return false;
  history.replaceState(null, '', '#/planner');
  ui.plan = plan;
  ui.trip = null;
  ui.planState = 'empty';
  render();
  runGenerate(true);
  return true;
}

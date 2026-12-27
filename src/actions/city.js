/* Changing the host city. */
import { refresh } from '../app/router.js';
import { closeModal } from '../components/modal.js';
import { renderTopbar } from '../components/shell.js';
import { toast } from '../components/toast.js';
import { CITIES } from '../data/cities.js';
import { knownCity } from '../services/city.js';
import { invalidateItems } from '../services/items.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { esc } from '../utils/dom.js';

export function setCity(typed, country) {
  const name = knownCity(typed) ?? typed;
  S.profile.city = name;
  S.profile.country = country || (CITIES[name] ? CITIES[name].country : S.profile.country);
  invalidateItems();
  ui.plan = null;
  ui.trip = null;
  ui.heroIdx = 0;
  save();
  closeModal();
  renderTopbar();
  refresh();
  toast(`Destination set to ${esc(name)}. Recommendations updated.`);
}

/* Click handlers, one per data-a attribute. Onboarding. */
import { openSharedTrip } from './shared-trip.js';
import { go, render } from '../app/router.js';
import { renderTopbar } from '../components/shell.js';
import { toast } from '../components/toast.js';
import { CITIES } from '../data/cities.js';
import { obValid, ob, renderOnb, closeOnboarding } from '../pages/onboarding.js';
import { knownCity } from '../services/city.js';
import { invalidateItems } from '../services/items.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { $, esc } from '../utils/dom.js';
import { keepFocus } from '../utils/focus.js';

/* Draws the step and moves the focus to its title, so a screen reader reads the new question. */
function showStep() {
  renderOnb();
  const title = $('#onb h1');
  title.tabIndex = -1;
  title.focus();
}

export const onboardingActions = {
  'ob-next': () => {
    if (!obValid()) {
      const h = $('#obHint');
      h.textContent =
        ob.step === 2
          ? 'Pick at least one interest to continue.'
          : ob.step === 4
            ? 'Choose at least one option.'
            : ob.step === 1
              ? 'Choose a destination (and add the country for other cities).'
              : ob.step === 0
                ? 'Type your first name to continue.'
                : 'Please complete this step.';
      h.style.color = 'var(--rose-ink)';
      $('#obName')?.focus();
      return;
    }
    ob.step++;
    showStep();
  },
  'ob-back': () => {
    ob.step = Math.max(0, ob.step - 1);
    showStep();
  },
  'ob-goto': el => {
    ob.step = +el.dataset.v;
    showStep();
  },
  'ob-close': () => closeOnboarding(),
  'ob-city': el => {
    const v = el.dataset.v;
    if (v === '__other') {
      if (CITIES[ob.d.city]) {
        ob.d.city = '';
        ob.d.country = '';
      }
    } else {
      ob.d.city = v;
      ob.d.country = CITIES[v].country;
    }
    keepFocus(renderOnb);
    if (v === '__other') setTimeout(() => $('[data-ob="city"]')?.focus(), 30);
  },
  'ob-toggle': el => {
    const { f, v } = el.dataset,
      a = ob.d[f];
    ob.d[f] = a.includes(v) ? a.filter(x => x !== v) : a.concat(v);
    const y = $('#onb').scrollTop;
    keepFocus(renderOnb);
    $('#onb').scrollTop = y;
  },
  'ob-set': el => {
    ob.d[el.dataset.f] = el.dataset.v;
    const y = $('#onb').scrollTop;
    keepFocus(renderOnb);
    $('#onb').scrollTop = y;
  },
  'ob-finish': () => {
    const first = !S.onboarded,
      cityChanged = S.profile.city !== ob.d.city;
    const known = knownCity(ob.d.city);
    if (known) Object.assign(ob.d, { city: known, country: CITIES[known].country });
    S.profile = ob.d;
    S.onboarded = true;
    invalidateItems();
    ui.plan = null;
    ui.heroIdx = 0;
    if (cityChanged) {
      ui.trip = null;
    }
    save();
    closeOnboarding();
    renderTopbar();
    if (!openSharedTrip()) {
      go('dashboard');
      render();
    }
    toast(
      first
        ? `Welcome to ERASMATE, ${esc(S.profile.name)}! Your recommendations are ready.`
        : 'Preferences saved, recommendations updated.',
      'ok',
    );
  },
};

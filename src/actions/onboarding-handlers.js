/* Click handlers, one per data-a attribute. Onboarding. */
import { openSharedTrip } from './shared-trip.js';
import { go, render } from '../app/router.js';
import { renderTopbar } from '../components/shell.js';
import { toast } from '../components/toast.js';
import { CITIES } from '../data/cities.js';
import { obValid, ob, renderOnb, closeOnboarding } from '../pages/onboarding.js';
import { invalidateItems } from '../services/items.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { $, esc } from '../utils/dom.js';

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
              : 'Please complete this step.';
      h.style.color = 'var(--rose-ink)';
      return;
    }
    ob.step++;
    renderOnb();
  },
  'ob-back': () => {
    ob.step = Math.max(0, ob.step - 1);
    renderOnb();
  },
  'ob-goto': el => {
    ob.step = +el.dataset.v;
    renderOnb();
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
    renderOnb();
    if (v === '__other') setTimeout(() => $('[data-ob="city"]')?.focus(), 30);
  },
  'ob-toggle': el => {
    const { f, v } = el.dataset,
      a = ob.d[f];
    ob.d[f] = a.includes(v) ? a.filter(x => x !== v) : a.concat(v);
    const y = $('#onb').scrollTop;
    renderOnb();
    $('#onb').scrollTop = y;
  },
  'ob-set': el => {
    ob.d[el.dataset.f] = el.dataset.v;
    const y = $('#onb').scrollTop;
    renderOnb();
    $('#onb').scrollTop = y;
  },
  'ob-finish': () => {
    const first = !S.onboarded,
      cityChanged = S.profile.city !== ob.d.city;
    S.profile = ob.d;
    S.onboarded = true;
    invalidateItems();
    ui.plan = null;
    ui.heroIdx = 0;
    if (cityChanged) {
      ui.trip = null;
      ui.planState = 'empty';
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
        : 'Preferences saved — recommendations updated.',
      'ok',
    );
  },
};

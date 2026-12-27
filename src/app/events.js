/* One set of listeners for the whole app: elements declare what they do with data-a, data-form and data-in attributes. */
import { filterCities } from '../components/city-picker.js';
import { openSharedTrip } from '../actions/shared-trip.js';
import { FORMS } from '../actions/forms.js';
import { A } from '../actions/index.js';
import { render } from './router.js';
import { applyTheme } from './theme.js';
import { preloadBackdrop } from '../components/backdrop.js';
import { closeModal } from '../components/modal.js';
import { renderSearch } from '../components/search-box.js';
import { toast } from '../components/toast.js';
import { discGrid } from '../pages/discover.js';
import { ob, closeOnboarding, obUpdateNext, photoFor } from '../pages/onboarding.js';
import { nextSaturday } from '../services/travel.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { $, $$ } from '../utils/dom.js';
import { keepFocus } from '../utils/focus.js';

export function initEvents() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a]');
    const np = $('#notifPanel');
    if (np && np.innerHTML && !e.target.closest('#notifPanel') && !(t && t.dataset.a === 'notifs'))
      np.innerHTML = '';
    if (!e.target.closest('#search')) $('#searchResults')?.classList.remove('open');
    if (!t) return;
    const a = t.dataset.a;
    if (t.closest('#notifPanel') && a !== 'notifs-read') np.innerHTML = '';
    if (t.dataset.search) {
      $('#searchResults').classList.remove('open');
      $('#searchInput').value = '';
    }
    if (A[a]) {
      e.preventDefault();
      A[a](t, e);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if ($('.modal-wrap')) closeModal();
      else if (ob && ob.editing) closeOnboarding();
      $('#searchResults')?.classList.remove('open');
      const np = $('#notifPanel');
      if (np) np.innerHTML = '';
    }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !ob) {
      e.preventDefault();
      $('#searchInput')?.focus();
    }
    if (
      e.target.id === 'searchInput' &&
      (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')
    ) {
      const items = $$('#searchResults .sr-item');
      if (!items.length) return;
      let i = items.findIndex(x => x.classList.contains('focus'));
      if (e.key === 'Enter') {
        e.preventDefault();
        items[Math.max(0, i)].click();
        return;
      }
      e.preventDefault();
      items[i]?.classList.remove('focus');
      i = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[i].classList.add('focus');
      items[i].scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter' && ob && e.target.matches('[data-ob]')) {
      e.preventDefault();
      A['ob-next']();
    }
  });
  /* The photo of an answer starts to download when the pointer is over it */
  document.addEventListener('pointerover', e => {
    const option = ob && e.target.closest('[data-a="ob-city"], [data-a="ob-toggle"], [data-a="ob-set"]');
    if (option) preloadBackdrop(photoFor(option.dataset.f || 'city', option.dataset.v));
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'searchInput') return renderSearch();
    if (t.dataset.ob) {
      ob.d[t.dataset.ob] = t.value;
      obUpdateNext();
      const h = $('#obHint');
      if (h) h.textContent = '';
      return;
    }
    if (t.classList.contains('err') && t.value.trim()) t.classList.remove('err');
    const k = t.dataset.in;
    if (!k) return;
    if (k === 'city-q') filterCities(t.value);
    else if (k === 'disc-q') {
      ui.disc.q = t.value;
      $('#discGrid').innerHTML = discGrid();
    } else if (k === 'ev-q') {
      ui.disc.evQ = t.value;
      $('#discGrid').innerHTML = discGrid();
    } else if (k === 'people-q') {
      ui.com.peopleQ = t.value;
      const y = window.scrollY;
      render(true);
      const i = $('[data-in="people-q"]');
      i.focus();
      i.setSelectionRange(i.value.length, i.value.length);
      window.scrollTo(0, y);
    } else if (k === 'plan-other') ui.plan.other = t.value;
  });
  document.addEventListener('change', e => {
    const t = e.target,
      k = t.dataset.in;
    if (k === 'disc-sort') {
      ui.disc.sort = t.value;
      $('#discGrid').innerHTML = discGrid();
    } else if (k?.startsWith('plan-') && k !== 'plan-other') {
      ui.plan[k.slice('plan-'.length)] = t.value || nextSaturday(); // only the date can be empty
      ui.trip = null; // the page builds the new plan
      keepFocus(() => render(true));
      if (t.value === 'Other') $('#planOther')?.focus();
    } else if (k === 'theme') {
      S.settings.theme = t.value;
      applyTheme();
      save();
      toast('Appearance updated.');
    } else if (t.dataset.set) {
      const s = t.dataset.set;
      if (s === 'checkins') S.profile.checkins = t.checked;
      else S.settings[s] = t.checked;
      save();
      toast('Setting saved.');
    } else if (t.dataset.obCheck) ob.d[t.dataset.obCheck] = t.checked;
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-form]');
    if (!f) return;
    e.preventDefault();
    FORMS[f.dataset.form] && FORMS[f.dataset.form](f);
  });
  window.addEventListener('hashchange', () => {
    closeModal();
    if (ob || !openSharedTrip()) render();
    if (!ob) $('#view').focus({ preventScroll: true });
  });
  window.addEventListener(
    'scroll',
    () => {
      const tb = $('#topbar');
      if (tb) tb.classList.toggle('scrolled', window.scrollY > 4);
    },
    { passive: true },
  );
}

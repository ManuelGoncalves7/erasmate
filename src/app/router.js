/* Draws the page for the current route. */
import { route, NAV } from './routes.js';
import { refreshModal } from '../components/modal.js';
import { renderNav, renderTopbar } from '../components/shell.js';
import { $ } from '../utils/dom.js';
import { keepFocus } from '../utils/focus.js';

/* Pages register themselves from main.js, so the router does not depend on them. */
const PAGES = {};
const AFTER = {};
export function registerPages(pages, after = {}) {
  Object.assign(PAGES, pages);
  Object.assign(AFTER, after);
}

export function go(r) {
  if (route() === r) {
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else location.hash = '#/' + r;
}

export function render(keepScroll) {
  const r = route(),
    y = window.scrollY;
  const view = $('#view');
  const di = $('[data-form="send"] input'),
    draft = di ? di.value : '',
    dFocus = di && document.activeElement === di;
  view.innerHTML = `<div class="view">${PAGES[r]()}</div>`;
  const ni = $('[data-form="send"] input');
  if (ni && draft) ni.value = draft;
  if (ni && dFocus) ni.focus({ preventScroll: true });
  if (keepScroll) {
    view.firstElementChild.style.animation = 'none';
    window.scrollTo(0, y);
  } else window.scrollTo(0, 0);
  renderNav();
  document.title = 'ERASMATE · ' + NAV.find(n => n[0] === r)[1];
  AFTER[r] && AFTER[r]();
}

export function refresh() {
  keepFocus(() => {
    render(true);
    renderTopbar();
  });
  refreshModal();
}

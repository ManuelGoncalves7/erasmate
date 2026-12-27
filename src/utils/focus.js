/* Pages are drawn again after most clicks. These helpers keep the keyboard focus where the person left it. */
import { $ } from './dom.js';

const KEYS = ['data-a', 'data-id', 'data-v', 'data-f', 'data-to', 'data-in', 'data-ob', 'data-set', 'name'];

/* A selector that finds the same control after the page is drawn again, or null. */
export function focusKey(el = document.activeElement) {
  if (!el || el === document.body) return null;
  if (el.id) return '#' + CSS.escape(el.id);
  const attrs = KEYS.filter(k => el.hasAttribute(k)).map(k => `[${k}="${CSS.escape(el.getAttribute(k))}"]`);
  return attrs.length ? el.tagName.toLowerCase() + attrs.join('') : null;
}

export function focusOn(key) {
  if (key) $(key)?.focus({ preventScroll: true });
}

/* Runs a function that redraws part of the page and gives the focus back if it was lost. */
export function keepFocus(redraw) {
  const key = focusKey();
  redraw();
  if (document.activeElement === document.body) focusOn(key);
}

/* Only the top layer can be reached: dialog, then onboarding, then the app. */
export function updateLayers() {
  const dialog = $('.modal-wrap'),
    onboarding = $('#onb');
  $('#app')?.toggleAttribute('inert', !!(dialog || onboarding));
  onboarding?.toggleAttribute('inert', !!dialog);
}

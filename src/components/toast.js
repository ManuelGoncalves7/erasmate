/* Short messages at the bottom of the screen. */
import { ic } from './icons.js';
import { $ } from '../utils/dom.js';
import { uid } from '../utils/helpers.js';

export const TOAST_ACTIONS = {};

export function toast(msg, type = 'ok', action) {
  const el = document.createElement('div');
  const id = uid('t');
  el.className = 'toast ' + type;
  if (action) TOAST_ACTIONS[id] = action.fn;
  el.innerHTML = `<span class="ti">${ic(type === 'ok' ? 'check' : type === 'warn' ? 'info' : 'sparkles', 15, '', 2.2)}</span><span>${msg}</span>${action ? `<button type="button" data-a="toast-act" data-id="${id}">${action.label}</button>` : ''}`;
  $('#toasts').appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 260);
  }, 3600);
}

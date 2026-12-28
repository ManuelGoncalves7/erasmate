/* Modal dialogs. */
import { ic } from './icons.js';
import { $ } from '../utils/dom.js';
import { focusKey, focusOn, keepFocus, updateLayers } from '../utils/focus.js';

export let modalFn = null;
let opener = null; // control that opened the dialog

/* The dialog is named after its heading. */
function nameDialog(modal) {
  const title = modal.querySelector('h2');
  if (title) title.id = 'dialogTitle';
}

export function openModal(fn, opts = {}) {
  const from = $('.modal-wrap') ? opener : focusKey();
  closeModal();
  opener = from;
  modalFn = opts.live === false ? null : fn;
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${opts.size || ''}" role="dialog" aria-modal="true" aria-labelledby="dialogTitle" tabindex="-1">${typeof fn === 'function' ? fn() : fn}</div>`;
  wrap.addEventListener('mousedown', e => {
    if (e.target === wrap) closeModal();
  });
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';
  const modal = wrap.firstElementChild;
  nameDialog(modal);
  updateLayers();
  (modal.querySelector('[autofocus]') || modal).focus();
}

export function closeModal() {
  const w = $('.modal-wrap');
  modalFn = null;
  if (!w) return;
  w.remove();
  document.body.style.overflow = $('#onb') ? 'hidden' : '';
  updateLayers();
  focusOn(opener);
  opener = null;
}

export function refreshModal() {
  const m = $('.modal-wrap .modal');
  if (m && modalFn) {
    const st = m.querySelector('.modal-body')?.scrollTop;
    keepFocus(() => (m.innerHTML = modalFn()));
    nameDialog(m);
    const b = m.querySelector('.modal-body');
    if (b && st) b.scrollTop = st;
  }
}

export const mHead = (title, sub = '') =>
  `<div class="modal-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="close-fab" data-a="close" aria-label="Close">${ic('x', 18)}</button></div>`;

export function confirmModal(title, text, okLabel, onOk, danger) {
  CONFIRM_FN = onOk;
  openModal(
    `${mHead(title)}<div class="modal-body"><p class="muted">${text}</p></div><div class="modal-foot"><button type="button" class="btn btn-ghost" data-a="close">Cancel</button><button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-a="confirm-ok">${okLabel}</button></div>`,
    { size: 'sm', live: false },
  );
}

export let CONFIRM_FN = null;

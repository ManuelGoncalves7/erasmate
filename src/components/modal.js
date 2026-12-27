/* Modal dialogs. */
import { ic } from './icons.js';
import { $ } from '../utils/dom.js';

export let modalFn = null;

export function openModal(fn, opts = {}) {
  closeModal();
  modalFn = opts.live === false ? null : fn;
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${opts.size || ''}" role="dialog" aria-modal="true">${typeof fn === 'function' ? fn() : fn}</div>`;
  wrap.addEventListener('mousedown', e => {
    if (e.target === wrap) closeModal();
  });
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';
  setTimeout(() => {
    const f = wrap.querySelector('[autofocus]') || wrap.querySelector('input:not([type=checkbox]),textarea');
    f && f.focus();
  }, 60);
}

export function closeModal() {
  const w = $('.modal-wrap');
  if (w) w.remove();
  modalFn = null;
  document.body.style.overflow = '';
}

export function refreshModal() {
  const m = $('.modal-wrap .modal');
  if (m && modalFn) {
    const st = m.querySelector('.modal-body')?.scrollTop;
    m.innerHTML = modalFn();
    const b = m.querySelector('.modal-body');
    if (b && st) b.scrollTop = st;
  }
}

export const mHead = (title, sub = '') =>
  `<div class="modal-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="close-fab" data-a="close" aria-label="Close">${ic('x', 18)}</button></div>`;

export function confirmModal(title, text, okLabel, onOk, danger) {
  CONFIRM_FN = onOk;
  openModal(
    `${mHead(title)}<div class="modal-body"><p class="muted">${text}</p></div><div class="modal-foot"><button class="btn btn-ghost" data-a="close">Cancel</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-a="confirm-ok">${okLabel}</button></div>`,
    { size: 'sm', live: false },
  );
}

export let CONFIRM_FN = null;

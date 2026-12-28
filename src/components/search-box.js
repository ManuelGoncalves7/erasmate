/* Search results dropdown. */
import { art } from './art.js';
import { avatar } from './avatar.js';
import { ic } from './icons.js';
import { searchAll } from '../services/search.js';
import { $, esc } from '../utils/dom.js';

export function renderSearch() {
  const q = $('#searchInput').value,
    box = $('#searchResults');
  if (!q.trim()) {
    box.classList.remove('open');
    box.innerHTML = '';
    return;
  }
  const res = searchAll(q);
  let g = '';
  box.innerHTML = res.length
    ? res
        .map((r, i) => {
          const head = r.g !== g ? `<div class="sr-group">${r.g}</div>` : '';
          g = r.g;
          return (
            head +
            `<button type="button" class="sr-item ${i === 0 ? 'focus' : ''}" data-a="${r.a}" data-id="${esc(r.id)}" data-search="1">
      <span class="sr-thumb">${r.person ? avatar(r.person, 'av-sm') : `<div class="cover" style="width:34px;height:34px">${art(r.art)}</div>`}</span>
      <span class="grow"><span class="bold ellipsis" style="display:block">${esc(r.t)}</span><span class="xs subtle ellipsis" style="display:block">${esc(r.s)}</span></span>${ic('chevR', 15, 'subtle')}</button>`
          );
        })
        .join('')
    : `<div class="empty" style="padding:22px">${ic('search', 20)}<span>No results for “${esc(q)}”</span><span class="xs subtle">Try “padel”, “Budapest” or “Sofia”.</span></div>`;
  box.classList.add('open');
}

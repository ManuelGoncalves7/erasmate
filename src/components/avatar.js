/* Avatars. */
import { STU } from '../data/students.js';
import { S } from '../state/store.js';
import { esc } from '../utils/dom.js';

export function avatar(p, size = '') {
  if (p === 'me' || !p) {
    const n = S.profile.name || 'You';
    return `<span class="av ${size}" style="background:linear-gradient(140deg,#172B4D,#497BFA)">${esc(n[0] || 'Y').toUpperCase()}</span>`;
  }
  const s = typeof p === 'string' ? STU[p] : p;
  if (!s) return `<span class="av ${size}" style="background:#8B95AA">${esc(String(p)[0] || '?')}</span>`;
  return `<span class="av ${size} ${s.online && size !== 'av-xs' ? 'online' : ''}" style="background:${s.color}">${esc(s.name[0])}${esc((s.last || '')[0] || '')}</span>`;
}

export function avStack(list, total, max = 4) {
  const shown = list.slice(0, max);
  const more = total - shown.length;
  return `<div class="av-stack">${shown.map(s => avatar(s, 'av-xs')).join('')}${more > 0 ? `<span class="av av-xs more">+${more > 99 ? 99 : more}</span>` : ''}</div>`;
}

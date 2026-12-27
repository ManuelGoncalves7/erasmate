/* Mood faces and the daily check-in card. */
import { ic } from './icons.js';
import { MOOD, MOODS, MOOD_MSG } from '../data/moods.js';
import { S } from '../state/store.js';
import { iso, TODAY } from '../utils/dates.js';

export function face(k) {
  const m = MOOD[k];
  const mouths = {
    great: '<path d="M12 21.5c2 3.5 8 3.5 10 0" stroke-width="2.2"/>',
    good: '<path d="M12.5 21c2 2.2 7 2.2 9 0" stroke-width="2.2"/>',
    okay: '<path d="M12.5 22h9" stroke-width="2.2"/>',
    low: '<path d="M12.5 23.5c2-2.2 7-2.2 9 0" stroke-width="2.2"/>',
    stressed: '<path d="M12 23c1.2-1.4 2.4-1.4 3.4 0s2.3 1.4 3.4 0 2.3-1.4 3.4 0" stroke-width="2"/>',
  };
  const eyes =
    k === 'great'
      ? '<path d="M11.5 15.5c.8-1.4 2.6-1.4 3.4 0M19.1 15.5c.8-1.4 2.6-1.4 3.4 0" stroke-width="2"/>'
      : k === 'stressed'
        ? '<path d="M11.5 14l3 1.5M22.5 14l-3 1.5" stroke-width="2"/><circle cx="13.3" cy="17" r="1.3" fill="currentColor" stroke="none"/><circle cx="20.7" cy="17" r="1.3" fill="currentColor" stroke="none"/>'
        : '<circle cx="13.3" cy="16" r="1.5" fill="currentColor" stroke="none"/><circle cx="20.7" cy="16" r="1.5" fill="currentColor" stroke="none"/>';
  return `<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-linecap="round" style="color:${m.color}" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="${m.bg}" stroke="${m.color}" stroke-width="1.6"/>${eyes}${mouths[k]}</svg>`;
}

/* The five moods, with a short message after choosing one. */
export function moodPicker() {
  const today = S.moods[iso(TODAY)];
  return `<div class="moods">${MOODS.map(m => `<button class="mood ${today === m.k ? 'active' : ''}" data-a="mood" data-v="${m.k}" style="${today === m.k ? 'color:' + m.color : ''}" aria-pressed="${today === m.k}">${face(m.k)}<span>${m.label}</span></button>`).join('')}</div>
    <p class="small muted mt-12">${today ? MOOD_MSG[today][0] : 'Only you can see this.'}</p>`;
}

export function moodCard(full) {
  const today = S.moods[iso(TODAY)];
  return `<div class="card pad" ${full ? '' : 'style="background:linear-gradient(160deg,var(--surface) 55%,var(--lav-soft))"'}>
    <div class="card-head"><h2>${ic('heart', 17)} How are you feeling today?</h2><span class="tag tag-lav" title="Only visible to you">${ic('lock', 11)} Private</span></div>
    <div class="moods">${MOODS.map(m => `<button class="mood ${today === m.k ? 'active' : ''}" data-a="mood" data-v="${m.k}" style="${today === m.k ? 'color:' + m.color : ''}" aria-pressed="${today === m.k}">${face(m.k)}<span>${m.label}</span></button>`).join('')}</div>
    ${
      today
        ? `<div class="mood-msg"><b>${MOOD_MSG[today][0]}</b>${MOOD_MSG[today][1]}
      <div class="row-wrap mt-8">${['low', 'stressed', 'okay'].includes(today) ? `<button class="link-btn" data-a="nav" data-to="wellbeing">See gentle suggestions ${ic('chevR', 13)}</button>` : `<button class="link-btn" data-a="nav" data-to="community">See what's on ${ic('chevR', 13)}</button>`}</div></div>`
        : `<p class="xs subtle mt-12 icon-line">${ic('lock', 11)} Saved only on this device. Never shared with other students.</p>`
    }
  </div>`;
}

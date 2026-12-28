/* Notifications panel. */
import { ic } from './icons.js';
import { renderTopbar } from './shell.js';
import { S, save } from '../state/store.js';
import { timeAgo } from '../utils/dates.js';
import { $ } from '../utils/dom.js';
import { uid } from '../utils/helpers.js';

export function pushNotif(text, icon, c, to) {
  if (!S.settings.notifs) return;
  S.notifs.unshift({ id: uid('n'), icon, c, text, ts: Date.now(), read: false, to });
  S.notifs = S.notifs.slice(0, 30);
  save();
  renderTopbar();
}

export function renderNotifs() {
  const p = $('#notifPanel');
  if (p.innerHTML) {
    p.innerHTML = '';
    return;
  }
  p.innerHTML = `<div class="dropdown" role="dialog" aria-label="Notifications">
    <div class="dd-head"><h3>Notifications</h3><button type="button" class="link-btn" data-a="notifs-read">Mark all as read</button></div>
    <div style="max-height:420px;overflow:auto">${
      S.notifs.length
        ? S.notifs
            .map(
              n => `
      <button type="button" class="notif ${n.read ? '' : 'unread'}" data-a="notif" data-id="${n.id}">
        <span class="ni tag-${n.c}" style="background:var(--${n.c === 'teal' ? 'teal' : n.c}-soft)">${ic(n.icon, 17)}</span>
        <span class="grow"><span style="display:block;font-size:13px">${n.text}</span><span class="xs subtle">${timeAgo(n.ts)}</span></span>
      </button>`,
            )
            .join('')
        : `<div class="empty">${ic('bell', 22)}<span>You're all caught up.</span></div>`
    }</div></div>`;
}

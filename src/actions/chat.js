/* Conversations. */
import { go, refresh } from '../app/router.js';
import { route } from '../app/routes.js';
import { closeModal } from '../components/modal.js';
import { toast } from '../components/toast.js';
import { REPLIES } from '../data/community.js';
import { STU } from '../data/students.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { uid, pick } from '../utils/helpers.js';

export function ensureConvo(sid) {
  let c = S.convos.find(x => x.with === sid && !x.group);
  if (!c) {
    c = { id: uid('c'), with: sid, unread: false, msgs: [] };
    S.convos.push(c);
  }
  return c;
}

export function openConvo(cid) {
  ui.com.tab = 'messages';
  ui.com.convo = cid;
  ui.com.mobileChat = true;
  const c = S.convos.find(x => x.id === cid);
  if (c) c.unread = false;
  save();
  closeModal();
  if (route() !== 'community') go('community');
  else refresh();
}

export function sendMsg(cid, text) {
  const c = S.convos.find(x => x.id === cid);
  if (!c || !text.trim()) return;
  c.msgs.push({ me: true, text: text.trim(), ts: Date.now() });
  save();
  refresh();
  const who = c.group ? STU[pick(c.members)] : STU[c.with];
  if (!who) return;
  setTimeout(() => {
    ui.typing[cid] = true;
    if (route() === 'community' && ui.com.tab === 'messages') refresh();
  }, 600);
  setTimeout(
    () => {
      ui.typing[cid] = false;
      c.msgs.push({
        me: false,
        text: pick(REPLIES[who.id] || REPLIES.default),
        ts: Date.now(),
        who: c.group ? who.name : null,
      });
      const viewing =
        route() === 'community' &&
        ui.com.tab === 'messages' &&
        (ui.com.convo === cid || (!ui.com.convo && S.convos.length));
      if (!viewing) {
        c.unread = true;
        toast(`New message from ${who.name}`, 'info', { label: 'Open', fn: () => openConvo(cid) });
      }
      save();
      refresh();
    },
    1900 + Math.random() * 900,
  );
}

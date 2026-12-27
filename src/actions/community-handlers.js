/* Click handlers, one per data-a attribute. Community. */
import { toggleJoin } from './activities.js';
import { openConvo, ensureConvo, sendMsg } from './chat.js';
import { connect } from './connections.js';
import { copyText } from './share.js';
import { go, refresh } from '../app/router.js';
import { route } from '../app/routes.js';
import { toast } from '../components/toast.js';
import { GROUPS } from '../data/community.js';
import { STU } from '../data/students.js';
import { allPosts } from '../pages/community.js';
import { fill } from '../services/city.js';
import { isSaved } from '../services/items.js';
import { appUrl } from '../services/trip-link.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { esc, $ } from '../utils/dom.js';
import { uid } from '../utils/helpers.js';

export const communityActions = {
  'com-tab': el => {
    ui.com.tab = el.dataset.v;
    ui.com.mobileChat = false;
    if (route() !== 'community') go('community');
    else refresh();
  },
  'people-filter': el => {
    ui.com.peopleFilter = el.dataset.v;
    refresh();
  },
  'join-group': el => {
    const id = el.dataset.id,
      g = GROUPS.find(x => x.id === id),
      on = S.groups.includes(id);
    S.groups = on ? S.groups.filter(x => x !== id) : S.groups.concat(id);
    save();
    refresh();
    toast(
      on
        ? `You left ${esc(fill(g.name))}.`
        : `Welcome to ${esc(fill(g.name))}! You're member #${g.members + 1}.`,
      on ? 'info' : 'ok',
    );
  },
  'del-tgroup': el => {
    S.travelGroups = S.travelGroups.filter(g => g.id !== el.dataset.id);
    save();
    refresh();
    toast('You left the travel group.', 'info');
  },
  'post-act': el => {
    const p = allPosts().find(x => x.id === el.dataset.id);
    if (p.action === 'interest') {
      const on = S.interestedPosts.includes(p.id);
      S.interestedPosts = on ? S.interestedPosts.filter(x => x !== p.id) : S.interestedPosts.concat(p.id);
      if (!on && p.link && !isSaved(p.link)) S.saved.push(p.link);
      save();
      refresh();
      if (!on)
        toast(`${STU[p.by].name} will see you're interested. Saved to your plans.`, 'ok', {
          label: 'Join now',
          fn: () => toggleJoin(p.link),
        });
    } else if (p.action === 'group') {
      const on = S.tripGroups.includes(p.dest);
      if (on) {
        S.tripGroups = S.tripGroups.filter(x => x !== p.dest);
        toast('You left the group.', 'info');
      } else {
        S.tripGroups.push(p.dest);
        const conv = {
          id: uid('c'),
          group: `${p.dest} weekend crew`,
          members: [p.by, 's7'],
          unread: true,
          msgs: [
            {
              me: false,
              who: STU[p.by].name,
              text: `Yay, welcome ${S.profile.name}! Sharing train times later today.`,
              ts: Date.now(),
            },
          ],
        };
        S.convos.push(conv);
        toast(`You joined ${STU[p.by].name}'s ${p.dest} group.`, 'ok', {
          label: 'Chat',
          fn: () => openConvo(conv.id),
        });
      }
      save();
      refresh();
    } else if (p.action === 'event') toggleJoin(p.link);
  },
  'del-post': el => {
    const p = S.posts.find(x => x.id === el.dataset.id);
    S.posts = S.posts.filter(x => x.id !== el.dataset.id);
    save();
    refresh();
    toast('Post deleted.', 'info', {
      label: 'Undo',
      fn: () => {
        S.posts.unshift(p);
        save();
        refresh();
      },
    });
  },
  share: el => {
    const p = allPosts().find(x => x.id === el.dataset.id);
    copyText(`“${fill(p.title)}” on ERASMATE: ${appUrl()}#/community`);
  },
  connect: el => connect(el.dataset.id),
  message: el => {
    const c = ensureConvo(el.dataset.id);
    save();
    openConvo(c.id);
  },
  convo: el => openConvo(el.dataset.id),
  'convo-open': el => openConvo(el.dataset.id),
  'chat-back': () => {
    ui.com.mobileChat = false;
    ui.com.convo = null;
    refresh();
  },
  quick: el => {
    const f = $('[data-form="send"]');
    if (f) sendMsg(f.dataset.id, el.dataset.v);
  },
};

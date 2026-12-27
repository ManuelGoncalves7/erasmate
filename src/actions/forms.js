/* Form handlers, one per data-form attribute. */
import { sendMsg, openConvo } from './chat.js';
import { setCity } from './city.js';
import { refresh, go, render } from '../app/router.js';
import { route } from '../app/routes.js';
import { closeModal } from '../components/modal.js';
import { pushNotif } from '../components/notifications.js';
import { renderTopbar } from '../components/shell.js';
import { toast } from '../components/toast.js';
import { STU } from '../data/students.js';
import { invalidateItems } from '../services/items.js';
import { moveTrip, tripSig } from '../services/travel.js';
import { S, save } from '../state/store.js';
import { ui } from '../state/ui.js';
import { fmtDate } from '../utils/dates.js';
import { $, esc } from '../utils/dom.js';
import { uid } from '../utils/helpers.js';

/* Forms */
export const FORMS = {
  send: f => {
    const i = f.elements.m;
    const v = i.value;
    i.value = '';
    sendMsg(f.dataset.id, v);
    setTimeout(() => $('[data-form="send"] input')?.focus(), 30);
  },
  quickpost: f => {
    const t = f.elements.t.value.trim();
    if (!t) {
      f.elements.t.focus();
      return;
    }
    S.posts.unshift({
      id: uid('mp'),
      by: 'me',
      title: t,
      text: '',
      meta: [],
      interested: 0,
      ts: Date.now(),
      fresh: true,
    });
    save();
    refresh();
    setTimeout(() => {
      S.posts.forEach(p => delete p.fresh);
      save();
    }, 2500);
    toast('Posted to the community feed.');
  },
  create: f => {
    const e = f.elements,
      req = ['title', 'loc', 'date', 'time'];
    let ok = true;
    req.forEach(n => {
      const bad = !e[n].value.trim();
      e[n].classList.toggle('err', bad);
      if (bad) ok = false;
    });
    if (!ok) {
      toast('Please fill in the required fields.', 'warn');
      f.querySelector('.err')?.focus();
      return;
    }
    const cost = Math.max(0, parseFloat(e.cost.value) || 0),
      max = Math.max(2, parseInt(e.max.value) || 10);
    const tagMap = {
      Social: ['people'],
      Sports: ['sports', 'people'],
      Food: ['food', 'people'],
      Culture: ['culture'],
      Outdoor: ['nature', 'people'],
      Nightlife: ['nightlife', 'people'],
    };
    const it = {
      id: uid('c'),
      kind: 'activity',
      mine: true,
      title: e.title.value.trim(),
      desc: e.desc.value.trim() || 'New activity created on ERASMATE.',
      cat: e.cat.value,
      tags: tagMap[e.cat.value],
      date: e.date.value,
      time: e.time.value,
      cost,
      going: 1,
      max,
      loc: e.loc.value.trim(),
      org: 'me',
      art: e.art.value,
      emoji: e.emoji.value.trim(),
    };
    S.custom.push(it);
    S.joined.push(it.id);
    S.posts.unshift({
      id: uid('mp'),
      by: 'me',
      title: it.title,
      text: it.desc,
      link: it.id,
      art: it.art,
      emoji: it.emoji,
      meta: [
        ['pin', it.loc],
        ['euro', cost ? '€' + cost + '/person' : 'Free'],
        ['calendar', fmtDate(it.date) + ', ' + it.time],
        ['users', 'Max ' + max],
      ],
      interested: 0,
      ts: Date.now(),
      fresh: true,
    });
    invalidateItems();
    save();
    closeModal();
    ui.com.tab = 'feed';
    if (route() !== 'community') go('community');
    else refresh();
    toast(`“${esc(it.title)}” is live in the feed and Discover.`, 'ok');
    setTimeout(
      () =>
        pushNotif(
          `<b>2 students</b> are interested in your activity <b>${esc(it.title)}</b>.`,
          'sparkles',
          'blue',
          ['open', it.id],
        ),
      4000,
    );
    setTimeout(() => {
      S.posts.forEach(p => delete p.fresh);
      save();
    }, 2500);
  },
  tgroup: f => {
    const e = f.elements;
    if (!e.name.value.trim()) {
      e.name.classList.add('err');
      e.name.focus();
      return;
    }
    const members = [...f.querySelectorAll('input[name=inv]:checked')].map(x => x.value),
      t = ui.trip;
    const conv = {
      id: uid('c'),
      group: e.name.value.trim(),
      members,
      unread: false,
      msgs: [
        {
          me: true,
          text: e.msg.value.trim() || `Hey! Want to join me in ${t.dest} on ${fmtDate(e.date.value)}?`,
          ts: Date.now(),
        },
      ],
    };
    S.convos.push(conv);
    const g = { id: uid('tg'), name: conv.group, dest: t.dest, date: e.date.value, members, convo: conv.id };
    S.travelGroups.push(g);
    const trip = { ...moveTrip(t, e.date.value), group: g.name };
    trip.sig = tripSig(trip);
    S.trips = S.trips.filter(x => x.sig !== trip.sig).concat(trip);
    save();
    closeModal();
    render(true);
    toast(`“${esc(g.name)}” created with ${members.length} invite${members.length === 1 ? '' : 's'}.`, 'ok', {
      label: 'Open chat',
      fn: () => openConvo(conv.id),
    });
    if (members[0])
      setTimeout(() => {
        conv.msgs.push({ me: false, who: STU[members[0]].name, text: "I'm in! 🙌", ts: Date.now() });
        conv.unread = true;
        pushNotif(`<b>${STU[members[0]].name}</b> joined <b>${esc(g.name)}</b>.`, 'plane', 'teal', [
          'nav',
          'community',
        ]);
        save();
        refresh();
      }, 3000);
  },
  goal: f => {
    const v = f.elements.g.value.trim();
    if (!v) return;
    S.goals.push({ id: uid('w'), text: v, done: false, icon: 'target' });
    save();
    refresh();
    toast('Goal added.');
  },
  'other-city': f => {
    const c = f.elements.city.value.trim(),
      co = f.elements.country.value.trim();
    if (!c || !co) {
      toast('Enter both city and country.', 'warn');
      return;
    }
    setCity(c.charAt(0).toUpperCase() + c.slice(1), co);
  },
  profile: f => {
    const e = f.elements;
    if (!e.name.value.trim()) {
      e.name.classList.add('err');
      return;
    }
    Object.assign(S.profile, {
      name: e.name.value.trim(),
      study: e.study.value.trim(),
      homeUni: e.homeUni.value.trim(),
      bio: e.bio.value.trim(),
    });
    save();
    closeModal();
    renderTopbar();
    refresh();
    toast('Profile updated.');
  },
  personal: f => {
    const e = f.elements;
    if (!e.title.value.trim()) {
      e.title.classList.add('err');
      e.title.focus();
      return;
    }
    S.personal.push({ id: uid('pe'), title: e.title.value.trim(), date: e.date.value, time: e.time.value });
    save();
    closeModal();
    refresh();
    toast('Added to your planner.');
  },
};

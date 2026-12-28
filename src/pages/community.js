/* Community page: feed, groups, people and messages. */
import { art, cover } from '../components/art.js';
import { avatar } from '../components/avatar.js';
import { connectBtn, emptyState } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { unreadMsgs } from '../components/shell.js';
import { POSTS, GROUPS } from '../data/community.js';
import { INT } from '../data/interests.js';
import { STU, STUDENTS } from '../data/students.js';
import { fill } from '../services/city.js';
import { item, isJoined, whenStr } from '../services/items.js';
import { sharedWith, peopleRanked } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { timeAgo, relDay, hhmm, fmtDate } from '../utils/dates.js';
import { esc, $ } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

export function allPosts() {
  const mine = S.posts.map(p => ({ ...p, mine: true }));
  return mine
    .concat(POSTS.map(p => ({ ...p, ts: Date.now() - p.ago * 6e4 })))
    .filter(p => !S.hiddenPosts.includes(p.id));
}

/* "Anna and Elif", "Anna, Elif and 3 more" */
function nameList(names, total) {
  const more = total - names.length;
  if (more > 0) return `${names.join(', ')} and ${more} more`;
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || '';
}

const likes = interests => interests.map(i => INT[i].label.toLowerCase());

function youBothLike(s) {
  const shared = likes(sharedWith(s)).slice(0, 2);
  return shared.length ? `You both like ${shared.join(' and ')}` : '';
}

/* The one thing the post asks for */
function postAction(p, s, it) {
  const main = (on, text, done) =>
    `<button type="button" class="btn btn-sm ${on ? 'on' : 'btn-primary'}" data-a="post-act" data-id="${p.id}">${on ? `${ic('check', 14)} ${done}` : text}</button>`;
  if (p.mine)
    return it
      ? `<button type="button" class="btn btn-sm btn-ghost" data-a="open" data-id="${it.id}">See the activity</button>`
      : '';
  if (p.action === 'interest') return main(S.interestedPosts.includes(p.id), p.label, 'Interested');
  if (p.action === 'group') return main(S.tripGroups.includes(p.dest), p.label, 'You joined');
  if (p.action === 'event') return main(isJoined(it.id), p.label, 'Going');
  return S.connections[s.id] === 'connected' ? '' : connectBtn(s).replace('btn-soft', 'btn-primary');
}

export function postHtml(p) {
  const s = p.mine ? null : STU[p.by],
    it = p.link ? item(p.link) : null;
  const facts = it ? [whenStr(it), it.cost ? `${euro(it.cost)} each` : 'free', it.loc] : p.facts || [];
  const joined =
    S.interestedPosts.includes(p.id) ||
    S.tripGroups.includes(p.dest) ||
    (p.action === 'event' && isJoined(it.id));
  const names = STUDENTS.filter(x => x.id !== p.by && it?.tags.some(t => x.interests.includes(t)))
    .slice(0, 2)
    .map(x => x.name);
  const who = [...(joined ? ['You'] : []), ...names].slice(0, 2);
  const count = p.interested + (joined ? 1 : 0);
  const interested =
    p.mine || !count
      ? ''
      : who.length
        ? `${nameList(who, count)} are interested`
        : `${count} people are interested`;
  return `<article class="post ${p.fresh ? 'new' : ''}" id="post-${p.id}">
    ${p.mine ? avatar('me') : avatar(s)}
    <div class="post-main">
      <p class="small muted">${p.mine ? '<b>You</b>' : `<button type="button" class="post-name" data-a="person" data-id="${s.id}">${s.name}</button> from ${s.country}`}, ${timeAgo(p.ts)}</p>
      <h2>${esc(p.title)}</h2>
      ${p.text ? `<p>${esc(p.text)}</p>` : ''}
      ${facts.length ? `<p class="post-facts">${facts.map(esc).join(', ')}</p>` : ''}
      ${interested ? `<p class="small muted">${interested}</p>` : ''}
      <div class="post-actions">${postAction(p, s, it)}
        ${p.mine ? '' : `<button type="button" class="btn btn-sm btn-text" data-a="message" data-id="${s.id}">Message</button>`}
        <button type="button" class="btn btn-sm btn-text" data-a="share" data-id="${p.id}">Share</button>
        ${p.mine ? `<button type="button" class="btn btn-sm btn-text" data-a="del-post" data-id="${p.id}">Delete</button>` : ''}</div>
    </div>
    ${p.art ? `<div class="cover">${art(p.art)}${p.emoji ? `<span class="emoji">${esc(p.emoji)}</span>` : ''}</div>` : ''}
  </article>`;
}

const members = g => `${(g.members + (S.groups.includes(g.id) ? 1 : 0)).toLocaleString('en')} members`;

function joinGroup(g) {
  const joined = S.groups.includes(g.id);
  return `<button type="button" class="btn btn-sm ${joined ? 'on' : 'btn-primary'}" data-a="join-group" data-id="${g.id}" aria-label="${joined ? 'Leave' : 'Join'} ${esc(fill(g.name))}">${joined ? ic('check', 14) + ' Joined' : 'Join'}</button>`;
}

export function groupRow(g) {
  const shared = likes(g.interests.filter(i => S.profile.interests.includes(i)));
  return `<li class="row-item">${cover(g.art)}
    <div class="row-text"><h3><button type="button" class="open-item" data-a="group" data-id="${g.id}">${esc(fill(g.name))}</button></h3><p>${esc(g.desc)}</p><p class="small muted">${members(g)}${shared.length ? `. You like ${shared.join(' and ')}` : ''}.</p></div>
    <div class="row-side">${joinGroup(g)}</div></li>`;
}

export function personRow(s) {
  const both = youBothLike(s);
  return `<li class="row-item person-row">${avatar(s, 'av-lg')}
    <div class="row-text"><h3><button type="button" class="open-item" data-a="person" data-id="${s.id}">${s.name}</button></h3><p>${esc(s.bio)}</p><p class="small muted">${s.uni}, ${s.country}.${both ? ` ${both}.` : ''}</p></div>
    <div class="row-side">${connectBtn(s)}</div></li>`;
}

const travelGroupRow =
  g => `<li class="row-item person-row"><span class="av av-lg group-av">${ic('plane', 20)}</span>
    <div class="row-text"><h3>${esc(g.name)}</h3><p class="small muted">${esc(g.dest)}, ${fmtDate(g.date)}. ${g.members.length + 1} members.</p></div>
    <div class="row-side"><button type="button" class="btn btn-sm btn-primary" data-a="convo-open" data-id="${g.convo}">Open chat</button><button type="button" class="btn btn-sm btn-text" data-a="del-tgroup" data-id="${g.id}">Leave</button></div></li>`;

export function chatHtml() {
  const convos = S.convos.slice().sort((a, b) => (b.msgs.at(-1)?.ts || 0) - (a.msgs.at(-1)?.ts || 0));
  const active = S.convos.find(c => c.id === ui.com.convo) || (window.innerWidth > 760 ? convos[0] : null);
  const nameOf = c => (c.group ? c.group : STU[c.with].name + ' ' + STU[c.with].last);
  const avOf = (c, sz) =>
    c.group ? `<span class="av ${sz} group-av">${ic('users', 15)}</span>` : avatar(STU[c.with], sz);
  let lastDay = '';
  return `<div class="card chat ${active && ui.com.mobileChat ? 'has-active' : ''}">
    <div class="chat-list"><div class="chat-list-head"><p class="small muted">Replies are automatic. Messages stay on this device.</p></div>
      ${convos
        .map(c => {
          const last = c.msgs.at(-1);
          return `<button type="button" class="conv ${active && active.id === c.id ? 'active' : ''}" data-a="convo" data-id="${c.id}">${avOf(c, '')}
        <span class="grow" style="min-width:0"><span class="between"><b class="ellipsis small">${esc(nameOf(c))}</b><span class="xs subtle">${last ? timeAgo(last.ts).replace(' ago', '') : ''}</span></span>
        <span class="xs ${c.unread ? '' : 'subtle'} ellipsis" style="display:block;${c.unread ? 'font-weight:650' : ''}">${last ? (last.me ? 'You: ' : '') + esc(last.text) : 'Say hi'}</span></span>${c.unread ? '<span class="unread"></span>' : ''}</button>`;
        })
        .join('')}
    </div>
    <div class="chat-win">${
      active
        ? `
      <div class="chat-head"><button type="button" class="btn btn-sm btn-text btn-icon chat-back" style="display:none" data-a="chat-back" aria-label="Back">${ic('chevL', 18)}</button>${avOf(active, 'av-sm')}<div class="grow"><b>${esc(nameOf(active))}</b><div class="xs subtle">${active.group ? (active.members || []).length + 1 + ' members' : STU[active.with].online ? '<span style="color:var(--green-ink)">● Online</span>' : STU[active.with].country}</div></div>
        ${active.group ? '' : `<button type="button" class="btn btn-sm btn-ghost" data-a="person" data-id="${active.with}">Profile</button>`}</div>
      <div class="msgs" id="msgs">${active.msgs
        .map(m => {
          const d = relDay(new Date(m.ts));
          const sep = d !== lastDay ? `<div class="day-sep">${d}</div>` : '';
          lastDay = d;
          return (
            sep +
            `<div class="msg ${m.me ? 'me' : ''}">${m.who && !m.me ? `<div class="who">${esc(m.who)}</div>` : ''}${esc(m.text)}<small>${hhmm(m.ts)}</small></div>`
          );
        })
        .join('')}
        ${ui.typing[active.id] ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>
      ${active.msgs.length < 6 ? `<div class="quick-replies" style="padding-top:10px">${['Sounds good!', 'What time works?', 'Count me in!'].map(q => `<button type="button" class="chip" style="height:30px" data-a="quick" data-v="${esc(q)}">${q}</button>`).join('')}</div>` : ''}
      <form class="chat-input" data-form="send" data-id="${active.id}"><input name="m" placeholder="Write a message…" autocomplete="off" aria-label="Message"><button class="btn btn-blue btn-icon" type="submit" aria-label="Send">${ic('send', 17)}</button></form>`
        : `<div class="empty" style="margin:auto">${ic('msg', 26)}<b>Select a conversation</b></div>`
    }</div>
  </div>`;
}

function feed() {
  const shared = g => g.interests.filter(i => S.profile.interests.includes(i)).length;
  const mine = GROUPS.filter(g => S.groups.includes(g.id)),
    others = GROUPS.filter(g => !S.groups.includes(g.id))
      .sort((a, b) => shared(b) - shared(a))
      .slice(0, 3);
  const groupLink = g =>
    `<button type="button" class="bold" data-a="group" data-id="${g.id}">${esc(fill(g.name))}</button><span class="small muted">${members(g)}</span>`;
  const chats = S.tripGroups
    .map(dest => S.convos.findLast(c => c.group?.startsWith(`${dest} `)))
    .filter(Boolean);
  return `<div class="feed"><div>
      <form class="composer" data-form="quickpost"><label class="sr-only" for="newPost">New post</label><input class="input" id="newPost" name="t" placeholder="Ask something or share a plan" maxlength="140"><button class="btn btn-primary" type="submit">Post</button></form>
      <p class="small muted">Do you have a date and a place? <button type="button" class="text-link" data-a="create">Create an activity</button> so people can join.</p>
      ${allPosts().map(postHtml).join('')}
    </div>
    <aside>
      <section><h2>Your groups</h2>
        ${
          mine.length || S.travelGroups.length || chats.length
            ? `<ul class="plain-list">${chats.map(c => `<li><button type="button" class="bold" data-a="convo-open" data-id="${c.id}">${esc(c.group)}</button><span class="small muted">Open the group chat</span></li>`).join('')}${S.travelGroups.map(g => `<li><button type="button" class="bold" data-a="convo-open" data-id="${g.convo}">${esc(g.name)}</button><span class="small muted">${esc(g.dest)}, ${fmtDate(g.date)}</span></li>`).join('')}${mine.map(g => `<li>${groupLink(g)}</li>`).join('')}</ul>`
            : '<p class="muted">You are not in a group yet.</p>'
        }</section>
      ${others.length ? `<section><h2>Groups you may like</h2><ul class="plain-list">${others.map(g => `<li class="with-action"><div>${groupLink(g)}</div>${joinGroup(g)}</li>`).join('')}</ul></section>` : ''}
      <button type="button" class="text-link" data-a="com-tab" data-v="groups">See all groups</button>
    </aside></div>`;
}

const PEOPLE_FILTERS = [
  ['best', 'Shared interests'],
  ['all', 'Everyone'],
  ['connected', 'My connections'],
];

function people() {
  const c = ui.com,
    q = c.peopleQ.toLowerCase();
  let list = peopleRanked().filter(
    s => !q || (s.name + s.last + s.country + s.uni + s.interests.join(' ')).toLowerCase().includes(q),
  );
  if (c.peopleFilter === 'best') list = list.filter(s => sharedWith(s).length);
  if (c.peopleFilter === 'connected') list = list.filter(s => S.connections[s.id] === 'connected');
  return `<div class="discover-tools"><div class="search">${ic('search', 17)}<input type="search" data-in="people-q" value="${esc(c.peopleQ)}" placeholder="Name, country or interest" aria-label="Search people"></div>
      <div class="chips">${PEOPLE_FILTERS.map(([v, label]) => `<button type="button" class="chip ${c.peopleFilter === v ? 'active' : ''}" data-a="people-filter" data-v="${v}" aria-pressed="${c.peopleFilter === v}">${label}</button>`).join('')}</div></div>
    <div id="peopleGrid">${list.length ? `<ul class="rows">${list.map(personRow).join('')}</ul>` : emptyState('users', 'No one here yet', 'Try another filter or search.')}</div>`;
}

const groups = () =>
  `${S.travelGroups.length ? `<h2 class="rows-title">Your trips together</h2><ul class="rows">${S.travelGroups.map(travelGroupRow).join('')}</ul><h2 class="rows-title">Student groups</h2>` : ''}
  <ul class="rows">${GROUPS.map(groupRow).join('')}</ul>`;

const TABS = [
  ['feed', 'Feed', feed],
  ['groups', 'Groups', groups],
  ['people', 'People', people],
  ['messages', 'Messages', chatHtml],
];

export function communityPage() {
  const unread = unreadMsgs(),
    [, , body] = TABS.find(([v]) => v === ui.com.tab);
  return `
  <div class="page-head"><div><h1>Community</h1><p>These students are simulated, so you can try everything.</p></div></div>
  <div class="seg community-tabs">${TABS.map(([v, label]) => `<button type="button" class="${ui.com.tab === v ? 'active' : ''}" data-a="com-tab" data-v="${v}" aria-current="${ui.com.tab === v}">${label}${v === 'messages' && unread ? ` <span class="badge">${unread}</span>` : ''}</button>`).join('')}</div>
  ${body()}`;
}

export function communityAfter() {
  const m = $('#msgs');
  if (m) m.scrollTop = m.scrollHeight;
}

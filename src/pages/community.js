/* Community page: feed, groups, people and messages. */
import { art, cover } from '../components/art.js';
import { avatar, avStack } from '../components/avatar.js';
import { connectBtn, emptyState } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { unreadMsgs } from '../components/shell.js';
import { POSTS, GROUPS } from '../data/community.js';
import { INT } from '../data/interests.js';
import { STU, STUDENTS } from '../data/students.js';
import { fill, city } from '../services/city.js';
import { item, isJoined, allItems, going } from '../services/items.js';
import { sharedWith, upcoming, peopleRanked } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { timeAgo, relDay, hhmm, fmtDate } from '../utils/dates.js';
import { esc, $ } from '../utils/dom.js';

export function allPosts() {
  const mine = S.posts.map(p => ({ ...p, mine: true }));
  return mine
    .concat(POSTS.map(p => ({ ...p, ts: Date.now() - p.ago * 6e4 })))
    .filter(p => !S.hiddenPosts.includes(p.id));
}

export function postHtml(p) {
  const s = p.mine ? null : STU[p.by];
  const on = S.interestedPosts.includes(p.id);
  const it = p.link ? item(p.link) : null;
  let act = '';
  if (p.mine)
    act = it
      ? `<button class="btn btn-sm btn-primary" data-a="open" data-id="${it.id}">${ic('eye', 14)} View activity</button>`
      : '';
  else if (p.action === 'interest')
    act = `<button class="btn btn-sm ${on ? 'on' : 'btn-primary'}" data-a="post-act" data-id="${p.id}">${ic(on ? 'check' : 'star', 14)} ${on ? 'Interested' : p.label}</button>`;
  else if (p.action === 'group') {
    const g = S.tripGroups.includes(p.dest);
    act = `<button class="btn btn-sm ${g ? 'on' : 'btn-primary'}" data-a="post-act" data-id="${p.id}">${ic(g ? 'check' : 'users', 14)} ${g ? 'In the group' : p.label}</button>`;
  } else if (p.action === 'event')
    act =
      it && isJoined(it.id)
        ? `<button class="btn btn-sm on" data-a="post-act" data-id="${p.id}">${ic('check', 14)} Going</button>`
        : `<button class="btn btn-sm btn-primary" data-a="post-act" data-id="${p.id}">${ic('calPlus', 14)} ${p.label}</button>`;
  else if (p.action === 'connect') act = connectBtn(s).replace('btn-soft', 'btn-primary');
  const count =
    p.interested +
    (on ? 1 : 0) +
    (p.action === 'group' && S.tripGroups.includes(p.dest) ? 1 : 0) +
    (p.action === 'event' && it && isJoined(it.id) ? 1 : 0);
  const meta = (p.meta || [])
    .map(
      ([icn, txt]) =>
        `<span>${ic(icn, 14)} ${esc(fill(txt.replace('@L:', S.profile.city === 'Ljubljana' ? '' : '').replace('Ljubljana', S.profile.city)))}</span>`,
    )
    .join('');
  return `<article class="card post ${p.fresh ? 'new' : ''}" id="post-${p.id}">
    <div class="post-head">${p.mine ? avatar('me') : avatar(s)}
      <div class="grow"><div class="row" style="gap:6px"><b>${p.mine ? esc(S.profile.name) + ' (you)' : `<button data-a="person" data-id="${s.id}">${s.name}</button>`}</b>${p.mine ? '' : `<span class="cc-badge">${s.cc}</span><span class="small muted">${s.country}</span>`}</div><span class="xs subtle">${timeAgo(p.ts)} · ${esc(S.profile.city)}</span></div>
      ${p.mine ? `<button class="btn btn-sm btn-text btn-icon" data-a="del-post" data-id="${p.id}" title="Delete post">${ic('trash', 15)}</button>` : s && sharedWith(s).length ? `<span class="tag tag-shared">${sharedWith(s).length} shared interest${sharedWith(s).length > 1 ? 's' : ''}</span>` : ''}
    </div>
    <h3>${esc(p.title)}</h3>${p.text ? `<p>${esc(p.text)}</p>` : ''}
    ${p.art ? `<div class="post-media cover">${art(p.art)}${p.emoji ? `<span class="emoji">${esc(p.emoji)}</span>` : ''}</div>` : ''}
    ${meta ? `<div class="post-meta">${meta}</div>` : ''}
    <div class="post-foot">${avStack(STUDENTS.filter(x => x.id !== p.by).slice((p.id.length * 3) % 4, ((p.id.length * 3) % 4) + 3), count, 3)}<span class="small muted">${count} interested</span><span class="grow"></span>
      ${!p.mine && s ? `<button class="btn btn-sm btn-text" data-a="message" data-id="${s.id}">${ic('msg', 14)} Message</button>` : ''}
      <button class="btn btn-sm btn-text" data-a="share" data-id="${p.id}">${ic('share', 14)} Share</button>${act}</div>
  </article>`;
}

export function groupCard(g) {
  const joined = S.groups.includes(g.id);
  return `<article class="card group hover-lift">${cover(g.art)}
    <div class="group-body"><div class="group-icon tag-${g.c}" style="background:var(--${g.c === 'teal' ? 'teal' : g.c}-soft)">${ic(g.icon, 21)}</div>
      <div><h3 class="clickable" data-a="group" data-id="${g.id}">${esc(fill(g.name))}</h3><p class="small muted mt-4 clamp2">${esc(g.desc)}</p></div>
      <div class="row-wrap">${g.interests.map(i => `<span class="tag ${S.profile.interests.includes(i) ? 'tag-shared' : ''}">${INT[i].label.split(' ')[0]}</span>`).join('')}</div>
      <div class="between mt-4" style="margin-top:auto"><span class="small muted row" style="gap:6px">${ic('users', 14)} ${(g.members + (joined ? 1 : 0)).toLocaleString()} members</span>
        <button class="btn btn-sm ${joined ? 'on' : 'btn-primary'}" data-a="join-group" data-id="${g.id}">${joined ? ic('check', 14) + ' Joined' : 'Join group'}</button></div>
    </div></article>`;
}

export function personCard(s) {
  const sh = sharedWith(s);
  return `<article class="card person hover-lift">
    <div class="person-top">${avatar(s, 'av-lg')}<div class="grow" style="min-width:0"><button class="bold" data-a="person" data-id="${s.id}" style="font-size:15px">${s.name}</button> <span class="cc-badge">${s.cc}</span><div class="small muted ellipsis">${s.country} · ${s.uni}</div></div></div>
    <p class="small muted clamp2">${esc(s.bio)}</p>
    <div class="row-wrap">${s.interests.map(i => `<span class="tag ${sh.includes(i) ? 'tag-shared' : ''}">${INT[i].label.split(' ')[0]}</span>`).join('')}</div>
    <div class="row mt-4" style="justify-content:space-between"><span class="xs ${sh.length ? '' : 'subtle'}" style="${sh.length ? 'color:var(--green-ink);font-weight:650' : ''}">${sh.length ? sh.length + ' shared interest' + (sh.length > 1 ? 's' : '') : 'New perspective'}</span>
      <div class="row" style="gap:6px"><button class="btn btn-sm btn-ghost" data-a="person" data-id="${s.id}">View profile</button>${connectBtn(s)}</div></div>
  </article>`;
}

export function chatHtml() {
  const convos = S.convos.slice().sort((a, b) => (b.msgs.at(-1)?.ts || 0) - (a.msgs.at(-1)?.ts || 0));
  const active = S.convos.find(c => c.id === ui.com.convo) || (window.innerWidth > 760 ? convos[0] : null);
  const nameOf = c => (c.group ? c.group : STU[c.with].name + ' ' + STU[c.with].last);
  const avOf = (c, sz) =>
    c.group
      ? `<span class="av ${sz}" style="background:linear-gradient(140deg,#4BBF8A,#497BFA)">${ic('users', 15)}</span>`
      : avatar(STU[c.with], sz);
  let lastDay = '';
  return `<div class="card chat ${active && ui.com.mobileChat ? 'has-active' : ''}">
    <div class="chat-list"><div class="chat-list-head"><h3>Messages</h3><p class="xs subtle mt-4">Demo inbox — messages stay on this device.</p></div>
      ${convos
        .map(c => {
          const last = c.msgs.at(-1);
          return `<button class="conv ${active && active.id === c.id ? 'active' : ''}" data-a="convo" data-id="${c.id}">${avOf(c, '')}
        <span class="grow" style="min-width:0"><span class="between"><b class="ellipsis small">${esc(nameOf(c))}</b><span class="xs subtle">${last ? timeAgo(last.ts).replace(' ago', '') : ''}</span></span>
        <span class="xs ${c.unread ? '' : 'subtle'} ellipsis" style="display:block;${c.unread ? 'font-weight:650' : ''}">${last ? (last.me ? 'You: ' : '') + esc(last.text) : 'Say hi 👋'}</span></span>${c.unread ? '<span class="unread"></span>' : ''}</button>`;
        })
        .join('')}
    </div>
    <div class="chat-win">${
      active
        ? `
      <div class="chat-head"><button class="btn btn-sm btn-text btn-icon chat-back" style="display:none" data-a="chat-back" aria-label="Back">${ic('chevL', 18)}</button>${avOf(active, 'av-sm')}<div class="grow"><b>${esc(nameOf(active))}</b><div class="xs subtle">${active.group ? (active.members || []).length + 1 + ' members' : STU[active.with].online ? '<span style="color:var(--green-ink)">● Online</span>' : STU[active.with].country}</div></div>
        ${active.group ? '' : `<button class="btn btn-sm btn-ghost" data-a="person" data-id="${active.with}">Profile</button>`}</div>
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
      ${active.msgs.length < 6 ? `<div class="quick-replies" style="padding-top:10px">${['Sounds good! 🙌', 'What time works?', 'Count me in!'].map(q => `<button class="chip" style="height:30px" data-a="quick" data-v="${esc(q)}">${q}</button>`).join('')}</div>` : ''}
      <form class="chat-input" data-form="send" data-id="${active.id}"><input name="m" placeholder="Write a message…" autocomplete="off" aria-label="Message"><button class="btn btn-blue btn-icon" type="submit" aria-label="Send">${ic('send', 17)}</button></form>`
        : `<div class="empty" style="margin:auto">${ic('msg', 26)}<b>Select a conversation</b></div>`
    }</div>
  </div>`;
}

export function communityPage() {
  const c = ui.com,
    un = unreadMsgs();
  let body;
  if (c.tab === 'feed') {
    const myGroups = GROUPS.filter(g => S.groups.includes(g.id)),
      sug = GROUPS.filter(g => !S.groups.includes(g.id))
        .sort(
          (a, b) =>
            b.interests.filter(i => S.profile.interests.includes(i)).length -
            a.interests.filter(i => S.profile.interests.includes(i)).length,
        )
        .slice(0, 3);
    body = `<div class="layout"><div class="stack">
      <form class="card composer" data-form="quickpost">${avatar('me')}<input name="t" placeholder="Share a plan or ask a question, ${esc(S.profile.name)}…" aria-label="New post" maxlength="140"><button class="btn btn-primary" type="submit">Post</button><button class="btn btn-ghost btn-icon" type="button" data-a="create" title="Create a structured activity">${ic('calPlus', 17)}</button></form>
      ${allPosts().map(postHtml).join('')}
    </div><aside>
      <div class="card pad"><div class="card-head"><h3>Your groups</h3><button class="link-btn" data-a="com-tab" data-v="groups">All</button></div>
        ${myGroups.length || S.travelGroups.length ? S.travelGroups.map(g => `<div class="mini-person"><span class="av av-sm" style="background:linear-gradient(140deg,#4BBF8A,#497BFA)">${ic('plane', 14)}</span><div class="grow"><b class="small">${esc(g.name)}</b><div class="xs subtle">${esc(g.dest)} · ${fmtDate(g.date)}</div></div><button class="btn btn-sm btn-text btn-icon" data-a="convo-open" data-id="${g.convo}">${ic('msg', 15)}</button></div>`).join('') + myGroups.map(g => `<div class="mini-person"><span class="av av-sm" style="background:var(--${g.c === 'teal' ? 'teal' : g.c}-soft);color:var(--${g.c === 'teal' ? 'text-2' : g.c + '-ink'})">${ic(g.icon, 15)}</span><div class="grow"><button class="bold small" data-a="group" data-id="${g.id}">${esc(fill(g.name))}</button><div class="xs subtle">${g.members + 1} members</div></div></div>`).join('') : '<p class="small muted">You haven\'t joined any groups yet.</p>'}
      </div>
      <div class="card pad"><div class="card-head"><h3>Suggested for you</h3></div>${sug.map(g => `<div class="mini-person"><div class="cover" style="width:40px;height:40px;border-radius:10px;flex:none">${art(g.art)}</div><div class="grow" style="min-width:0"><button class="bold small ellipsis" data-a="group" data-id="${g.id}">${esc(fill(g.name))}</button><div class="xs subtle">${g.members} members</div></div><button class="btn btn-sm btn-soft" data-a="join-group" data-id="${g.id}">Join</button></div>`).join('') || '<p class="small muted">You\'ve joined every group — legend.</p>'}</div>
      <div class="card pad"><div class="card-head"><h3>${ic('trend', 16)} Trending this week</h3></div>${upcoming(
        allItems().filter(i => i.kind === 'event'),
      )
        .sort((a, b) => b.going - a.going)
        .slice(0, 3)
        .map(
          e =>
            `<button class="mini-person" style="width:100%;text-align:left" data-a="open" data-id="${e.id}"><div class="cover" style="width:40px;height:40px;border-radius:10px;flex:none">${art(e.art)}</div><div class="grow" style="min-width:0"><b class="small ellipsis" style="display:block">${esc(e.title)}</b><span class="xs subtle">${relDay(e.date)} · ${going(e)} going</span></div></button>`,
        )
        .join('')}</div>
    </aside></div>`;
  } else if (c.tab === 'groups') {
    body = `${S.travelGroups.length ? `<h2 style="margin-bottom:14px">Your travel groups</h2><div class="auto-grid" style="margin-bottom:28px">${S.travelGroups.map(g => `<div class="card pad"><div class="row">${avStack(['me', ...g.members], g.members.length + 1, 5)}<span class="grow"></span><span class="tag tag-teal">${ic('plane', 12)} ${esc(g.dest)}</span></div><h3 class="mt-12">${esc(g.name)}</h3><p class="small muted mt-4">${fmtDate(g.date, true)} · ${g.members.length + 1} members</p><div class="row mt-12"><button class="btn btn-sm btn-primary" data-a="convo-open" data-id="${g.convo}">${ic('msg', 14)} Open chat</button><button class="btn btn-sm btn-text" data-a="del-tgroup" data-id="${g.id}">Leave</button></div></div>`).join('')}</div>` : ''}
      <h2 style="margin-bottom:14px">Student groups</h2><div class="auto-grid">${GROUPS.map(groupCard).join('')}</div>`;
  } else if (c.tab === 'people') {
    const q = c.peopleQ.toLowerCase();
    let list = peopleRanked().filter(
      s => !q || (s.name + s.last + s.country + s.uni + s.interests.join(' ')).toLowerCase().includes(q),
    );
    if (c.peopleFilter === 'best') list = list.filter(s => sharedWith(s).length);
    if (c.peopleFilter === 'connected') list = list.filter(s => S.connections[s.id] === 'connected');
    body = `<div class="between" style="flex-wrap:wrap;margin-bottom:18px"><div class="search" style="max-width:340px">${ic('search', 17)}<input type="search" data-in="people-q" value="${esc(c.peopleQ)}" placeholder="Search by name, country, interest…" style="padding-right:12px"></div>
      <div class="chips">${[
        ['best', 'Shared interests'],
        ['all', 'Everyone'],
        ['connected', 'My connections'],
      ]
        .map(
          o =>
            `<button class="chip ${c.peopleFilter === o[0] ? 'active' : ''}" data-a="people-filter" data-v="${o[0]}">${o[1]}</button>`,
        )
        .join('')}</div></div>
      <div id="peopleGrid">${list.length ? `<div class="auto-grid">${list.map(personCard).join('')}</div>` : emptyState('users', 'No one here yet', 'Try another filter or search.')}</div>`;
  } else body = chatHtml();
  return `
  <div class="page-head"><div><div class="eyebrow">${ic('users', 14)} Community · ${esc(city())}</div><h1>Meet people. Make memories.</h1><p>Discover students who share your interests and organise experiences together.</p></div>
    <button class="btn btn-blue" data-a="create">${ic('plus', 16)} Create activity</button></div>
  <div class="seg" style="margin-bottom:20px">${[
    ['feed', 'Feed', 'sparkles'],
    ['groups', 'Groups', 'users'],
    ['people', 'People', 'userPlus'],
    ['messages', 'Messages', 'msg'],
  ]
    .map(
      t =>
        `<button class="${c.tab === t[0] ? 'active' : ''}" data-a="com-tab" data-v="${t[0]}">${ic(t[2], 15)} ${t[1]}${t[0] === 'messages' && un ? ` <span class="badge">${un}</span>` : ''}</button>`,
    )
    .join('')}</div>
  ${body}`;
}

export function communityAfter() {
  const m = $('#msgs');
  if (m) m.scrollTop = m.scrollHeight;
}

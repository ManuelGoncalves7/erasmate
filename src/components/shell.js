/* Application frame: sidebar, top bar and mobile navigation. */
import { route, NAV, MOBILE_NAV } from '../app/routes.js';
import { avatar } from './avatar.js';
import { logoMark, ic } from './icons.js';
import { ci } from '../services/city.js';
import { S } from '../state/store.js';
import { $, esc } from '../utils/dom.js';

export function unreadMsgs() {
  return S.convos.filter(c => c.unread).length;
}

export function renderShell() {
  $('#app').innerHTML = `
  <aside class="sidebar" aria-label="Main navigation">
    <div class="brand"><div class="brand-mark">${logoMark()}</div><div class="brand-text"><div class="brand-name">ERASMATE</div><div class="brand-tag">Your Erasmus. Your People.</div></div></div>
    <nav class="nav" id="nav"></nav>
    <div class="side-card">
      <h4>Tune your recommendations</h4>
      <p>Update interests, budget or destination — everything adapts instantly.</p>
      <button class="btn btn-ghost btn-sm btn-block" data-a="onboard">${ic('sliders', 15)} Edit preferences</button>
    </div>
  </aside>
  <div class="main">
    <header class="topbar" id="topbar"></header>
    <main class="content" id="view" tabindex="-1"></main>
  </div>
  <nav class="bottom-nav" id="bnav" aria-label="Mobile navigation"></nav>`;
  renderTopbar();
  renderNav();
}

export function renderNav() {
  const r = route();
  $('#nav').innerHTML = NAV.map(
    (
      n,
      i,
    ) => `${i === 0 ? '<div class="nav-section">Explore</div>' : i === 4 ? '<div class="nav-section">You</div>' : ''}
    <button class="nav-item ${r === n[0] ? 'active' : ''}" data-a="nav" data-to="${n[0]}" title="${n[1]}" ${r === n[0] ? 'aria-current="page"' : ''}>${ic(n[2], 19)}<span class="nav-label">${n[1]}</span>${n[0] === 'community' && unreadMsgs() ? `<span class="count">${unreadMsgs()}</span>` : ''}</button>`,
  ).join('');
  $('#bnav').innerHTML = MOBILE_NAV.map(
    n =>
      `<button class="${r === n[0] ? 'active' : ''}" data-a="nav" data-to="${n[0]}">${ic(n[2], 21)}<span>${n[1]}</span></button>`,
  ).join('');
}

export function renderTopbar() {
  const c = ci(),
    unread = S.notifs.some(n => !n.read);
  const prev = $('#searchInput'),
    sv = prev ? prev.value : '',
    sf = prev && document.activeElement === prev;
  setTimeout(() => {
    const si = $('#searchInput');
    if (si && sv) si.value = sv;
    if (si && sf) si.focus();
  }, 0);
  $('#topbar').innerHTML = `
    <div class="mobile-brand"><div class="brand-mark" style="width:34px;height:34px">${logoMark(18)}</div></div>
    <button class="city-chip" data-a="city" title="Change destination">${ic('pin', 15)}<span class="cn">${esc(S.profile.city)}, ${esc(S.profile.country || c.country)}</span><span class="cc">${esc(c.cc)}</span></button>
    <div class="search" id="search">
      ${ic('search', 17)}
      <input id="searchInput" type="search" placeholder="Search activities, places, people, groups…" autocomplete="off" aria-label="Search">
      <kbd>/</kbd>
      <div class="search-results" id="searchResults" role="listbox"></div>
    </div>
    <div class="top-actions">
      <div style="position:relative">
        <button class="icon-btn" data-a="notifs" aria-label="Notifications">${ic('bell', 19)}${unread ? '<span class="dot"></span>' : ''}</button>
        <div id="notifPanel"></div>
      </div>
      <button class="avatar-btn" data-a="nav" data-to="profile" aria-label="Your profile">${avatar('me')}</button>
    </div>`;
}

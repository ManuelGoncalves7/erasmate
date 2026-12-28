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
  <button type="button" class="skip-link" data-a="skip">Skip to content</button>
  <aside class="sidebar" aria-label="Main navigation">
    <div class="brand"><div class="brand-mark">${logoMark()}</div><div class="brand-text"><div class="brand-name">ERASMATE</div><div class="brand-tag">For Erasmus students</div></div></div>
    <nav class="nav" id="nav"></nav>
    <button type="button" class="btn btn-ghost side-prefs" data-a="onboard" aria-label="Change my answers" title="Change my answers">${ic('sliders', 15)} <span class="nav-label">Change my answers</span></button>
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
  $('#nav').innerHTML = NAV.map((n, i) => {
    const unread = n[0] === 'community' ? unreadMsgs() : 0;
    const label = unread ? `${n[1]}, ${unread} unread` : n[1];
    return `${i === 0 ? '<div class="nav-section">Explore</div>' : i === 4 ? '<div class="nav-section">You</div>' : ''}
    <button type="button" class="nav-item ${r === n[0] ? 'active' : ''}" data-a="nav" data-to="${n[0]}" aria-label="${label}" title="${n[1]}" ${r === n[0] ? 'aria-current="page"' : ''}>${ic(n[2], 19)}<span class="nav-label">${n[1]}</span>${unread ? `<span class="count">${unread}</span>` : ''}</button>`;
  }).join('');
  $('#bnav').innerHTML = MOBILE_NAV.map(
    n =>
      `<button type="button" class="${r === n[0] ? 'active' : ''}" data-a="nav" data-to="${n[0]}"${r === n[0] ? ' aria-current="page"' : ''}>${ic(n[2], 21)}<span>${n[1]}</span></button>`,
  ).join('');
  const syncTopNav = (sel, active) => {
    const el = $(sel);
    if (!el) return;
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  };
  syncTopNav('.mobile-cal', r === 'myerasmus');
  syncTopNav('.avatar-btn', r === 'profile');
}

export function renderTopbar() {
  const c = ci(),
    r = route(),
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
    <button type="button" class="city-chip" data-a="city" aria-label="Change destination: ${esc(S.profile.city)}, ${esc(S.profile.country || c.country)}" title="Change destination">${ic('pin', 15)}<span class="cn">${esc(S.profile.city)}, ${esc(S.profile.country || c.country)}</span><span class="cc">${esc(c.cc)}</span></button>
    <div class="search" id="search">
      ${ic('search', 17)}
      <input id="searchInput" type="search" placeholder="Search" autocomplete="off" aria-label="Search">
      <kbd>/</kbd>
      <div class="search-results" id="searchResults" role="listbox"></div>
    </div>
    <div class="top-actions">
      <button type="button" class="icon-btn mobile-cal${r === 'myerasmus' ? ' active' : ''}" data-a="nav" data-to="myerasmus" aria-label="My Erasmus" title="My Erasmus"${r === 'myerasmus' ? ' aria-current="page"' : ''}>${ic('calendar', 19)}</button>
      <div style="position:relative">
        <button type="button" class="icon-btn" data-a="notifs" aria-label="Notifications">${ic('bell', 19)}${unread ? '<span class="dot"></span>' : ''}</button>
        <div id="notifPanel"></div>
      </div>
      <button type="button" class="avatar-btn${r === 'profile' ? ' active' : ''}" data-a="nav" data-to="profile" aria-label="Your profile"${r === 'profile' ? ' aria-current="page"' : ''}>${avatar('me')}</button>
    </div>`;
}

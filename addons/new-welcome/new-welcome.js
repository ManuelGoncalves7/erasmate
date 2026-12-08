// New welcome page (first onboarding step only)
(function () {
  'use strict';

  if (typeof window.renderOnb !== 'function') {
    console.warn('[new-welcome] renderOnb() not found - load this script after the app script.');
    return;
  }

  const PHOTOS = document.currentScript.src.replace(/[^/]*$/, '') + '../real-photos/images/';

  const style = document.createElement('style');
  style.textContent = `
    /* full width */
    .onb-welcome .onb-card, .onb-welcome .onb-foot-inner { max-width: 1320px; }
    .onb-welcome .onb-main { align-items: center; padding-top: 0; }

    .nw { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: clamp(32px, 5vw, 88px); align-items: center; }
    .nw h1 { font-size: clamp(34px, 4.4vw, 68px); line-height: 1.04; letter-spacing: -.035em; margin-top: 12px; }
    .nw .lead { max-width: 520px; font-size: clamp(15px, 1.25vw, 19px); }
    .nw-points { list-style: none; padding: 0; margin: clamp(20px, 2.6vw, 34px) 0 0; display: grid; gap: clamp(10px, 1.2vw, 16px); }
    .nw-points li { display: flex; align-items: center; gap: 14px; font-size: clamp(14px, 1.05vw, 16px); color: var(--text-2); }
    .nw-points b { color: var(--text); font-weight: 650; }
    .nw-points .oi { width: clamp(34px, 2.8vw, 42px); height: clamp(34px, 2.8vw, 42px); border-radius: 11px; display: grid; place-items: center; flex: none; }
    .nw-name { margin-top: clamp(22px, 2.8vw, 36px); max-width: 400px; }

    .nw-collage { display: grid; grid-template-columns: 1.2fr 1fr; grid-template-rows: 1.25fr 1fr .9fr; gap: clamp(8px, .9vw, 14px); height: clamp(380px, calc(100vh - 230px), 760px); }
    .nw-tile { position: relative; border-radius: clamp(14px, 1.4vw, 22px); overflow: hidden; background: var(--surface-3); }
    .nw-tile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; }
    .nw-tile:hover img { transform: scale(1.04); }
    .nw-tile .cap { position: absolute; left: 12px; bottom: 12px; color: #fff; font-size: 12.5px; font-weight: 600; background: rgba(10, 18, 36, .45); padding: 4px 10px; border-radius: 99px; }
    .nw-t1 { grid-row: span 2; }
    .nw-t4 { grid-column: span 2; }

    /* tablet */
    @media (max-width: 960px) {
      .nw { grid-template-columns: 1fr; gap: 28px; }
      .nw-collage { order: -1; height: clamp(300px, 42vh, 480px); }
      .nw h1 { font-size: clamp(32px, 6vw, 48px); }
      .nw .lead { max-width: 640px; }
      .nw-text { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 32px; align-items: start; }
      .nw-text > .eyebrow, .nw-text > h1, .nw-text > .lead { grid-column: 1 / -1; }
      .nw-name { align-self: end; max-width: none; }
    }
    /* phone */
    @media (max-width: 600px) {
      .nw-collage { height: 260px; grid-template-rows: 1.2fr 1fr .8fr; }
      .nw-text { display: block; }
      .nw-name { max-width: 400px; }
    }
  `;
  document.head.appendChild(style);

  function tile(cls, photo, caption, color) {
    return `<div class="nw-tile ${cls}" style="background:${color}">` +
      `<img src="${PHOTOS}${photo}.jpg" alt="" onerror="this.remove()">` +
      `<span class="cap">${caption}</span></div>`;
  }

  function welcomeHtml(d) {
    return `<div class="nw">
      <div class="nw-text">
        <div class="eyebrow">${ic('sparkles', 14)} Welcome to ERASMATE</div>
        <h1>Your Erasmus starts here.</h1>
        <p class="lead">Find trips, plans and people in your new city, and look after yourself along the way. Setup takes about a minute.</p>
        <ul class="nw-points">
          <li><span class="oi tag-blue">${ic('plane', 18)}</span><span><b>Plan and discover</b> trips and activities for your budget</span></li>
          <li><span class="oi tag-green">${ic('users', 18)}</span><span><b>Meet your people</b> through groups, teams and travel buddies</span></li>
          <li><span class="oi tag-lav">${ic('heart', 18)}</span><span><b>Feel good abroad</b> with private check-ins and support</span></li>
        </ul>
        <div class="field nw-name"><label for="obName">What should we call you?</label><input class="input" id="obName" data-ob="name" value="${esc(d.name)}" placeholder="Your first name" autocomplete="given-name"></div>
      </div>
      <div class="nw-collage" aria-hidden="true">
        ${tile('nw-t1', 'city-prague', 'Prague', '#3B5C8C')}
        ${tile('nw-t2', 'food', 'International dinner', '#6B4E3D')}
        ${tile('nw-t3', 'football', 'Football', '#3F6B4A')}
        ${tile('nw-t4', 'lake', 'Lake Bled', '#2E5E6E')}
      </div>
    </div>`;
  }

  const originalRenderOnb = window.renderOnb;
  window.renderOnb = function () {
    originalRenderOnb.apply(this, arguments);
    const onb = document.getElementById('onb');
    const isWelcome = typeof ob !== 'undefined' && !!ob && ob.step === 0;
    if (onb) onb.classList.toggle('onb-welcome', isWelcome);
    if (!isWelcome) return;
    const card = document.querySelector('#onb .onb-card');
    if (card) card.innerHTML = welcomeHtml(ob.d);
  };

  if (typeof ob !== 'undefined' && ob && ob.step === 0) window.renderOnb();
})();

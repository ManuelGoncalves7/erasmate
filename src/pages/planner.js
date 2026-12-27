/* Travel planner page. */
import { route } from '../app/routes.js';
import { cover } from '../components/art.js';
import { avatar } from '../components/avatar.js';
import { connectBtn } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { toast } from '../components/toast.js';
import { DESTS } from '../data/destinations.js';
import { INT } from '../data/interests.js';
import { DURATIONS, TRIP_BUDGETS, PLAN_INTERESTS, STYLES } from '../data/options.js';
import { STU, STUDENTS } from '../data/students.js';
import { city } from '../services/city.js';
import { sharedWith } from '../services/recommendations.js';
import { bestTrips, tripSig, defaultPlan, buildTrip } from '../services/travel.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { fmtDate, iso, TODAY } from '../utils/dates.js';
import { esc, $, $$ } from '../utils/dom.js';

export const LOAD_STEPS = [
  'Understanding your preferences…',
  'Finding experiences…',
  'Optimising your budget…',
  'Building your itinerary…',
];

export function planOut() {
  if (ui.planState === 'loading')
    return `<div class="card loading"><div class="orb"></div><div class="load-steps" id="loadSteps">${LOAD_STEPS.map((s, i) => `<div class="load-step ${i === 0 ? 'cur' : ''}"><span class="lsd">${ic('check', 12, '', 3)}</span>${s}</div>`).join('')}</div><p class="xs subtle">Simulated locally — no data leaves your device.</p></div>`;
  if (ui.planState !== 'result' || !ui.trip)
    return `<div class="card plan-empty">${cover('mountain')}<h2>Your itinerary will appear here</h2><p class="muted" style="max-width:420px">Choose a destination, duration, budget and what you love. ERASMATE will build a day-by-day plan and show you who else wants to go.</p>
    <div class="row-wrap mt-8" style="justify-content:center">${bestTrips()
      .slice(0, 3)
      .map(
        t =>
          `<button class="chip" data-a="explore-trip" data-id="${esc(t.key)}">${ic('sparkles', 14)} ${t.dest} · €${t.costs.total}</button>`,
      )
      .join('')}</div></div>`;
  const t = ui.trip,
    c = t.costs,
    saved = S.trips.some(x => x.sig === tripSig(t));
  const segs = [
    ['Transport', c.transport, '#497BFA', 'bus'],
    ['Accommodation', c.stay, '#8D7BE4', 'bed'],
    ['Food', c.food, '#EFA43A', 'food'],
    ['Activities', c.activities, '#4BBF8A', 'ticket'],
  ];
  const wanting = t.wanting
    .map(id => STU[id])
    .concat(
      STUDENTS.filter(s => !t.wanting.includes(s.id) && sharedWith(s).length).slice(
        0,
        Math.max(0, 3 - t.wanting.length),
      ),
    );
  const inGroup = S.tripGroups.includes(t.key);
  const kindColor = {
    travel: 'var(--text-3)',
    food: 'var(--amber)',
    social: 'var(--green)',
    act: 'var(--blue)',
  };
  return `<div class="stack" id="tripResult">
    <section class="trip-hero">${cover(t.art)}<div class="trip-hero-inner">
      <div class="row-wrap"><span class="tag tag-dark">${ic('sparkles', 12)} ${t.match}% match</span><span class="tag tag-dark">${t.styleLabel} style</span><span class="tag tag-dark">${ic('bus', 12)} ${t.time}</span></div>
      <h2 class="mt-8">${esc(t.dest)} — Your personalised ${t.durLabel.toLowerCase()}</h2>
      <div class="hero-stats mt-12"><div class="hero-stat"><b>€${c.total}</b><span>Estimated budget</span></div><div class="hero-stat"><b>${t.days} day${t.days > 1 ? 's' : ''}</b><span>Duration</span></div><div class="hero-stat"><b>${fmtDate(t.date)}</b><span>Departure</span></div></div>
    </div></section>
    <div class="card pad"><div class="grid g2" style="gap:10px 24px">${t.reasons.map(r => `<div class="reason">${ic('check', 15, '', 2.4)}<span>${esc(r)}</span></div>`).join('')}</div>
      ${t.notes.map(([k, n]) => `<div class="note ${k === 'warn' ? '' : k} mt-12">${ic(k === 'warn' ? 'info' : k === 'ok' ? 'check' : 'zap', 16)}<span>${esc(n)}</span></div>`).join('')}</div>
    <section><div class="section-title"><h2>Your itinerary</h2>${t.days > 2 ? `<span class="small muted row" style="gap:4px">Scroll ${ic('arrowR', 13)}</span>` : ''}</div>
      <div class="timeline">${t.itinerary
        .map(
          (
            d,
            i,
          ) => `<div class="tl-day"><div class="tl-day-head"><div><span class="xs subtle bold" style="text-transform:uppercase;letter-spacing:.05em">Day ${i + 1}</span><h3>${d.label}</h3></div><span class="tag">${fmtDate(d.date).split(', ')[1]}</span></div>
        <div class="tl-items">${d.items.map(x => `<div class="tl-item"><span class="tl-time">${x.time}</span><span class="tl-dot" style="color:${kindColor[x.kind] || kindColor.act}"></span><div class="tl-text"><b>${esc(x.t)}</b><small>${x.kind === 'travel' ? 'Transport' : x.kind === 'food' ? 'Food' : x.kind === 'social' ? 'Meet other students' : x.c ? '€' + x.c : 'Free'}${x.swapped ? ' · budget swap' : ''}</small></div></div>`).join('')}</div></div>`,
        )
        .join('')}</div>
    </section>
    <div class="grid g2">
      <div class="card pad"><div class="card-head"><h3>${ic('wallet', 17)} Cost estimate</h3><span class="tag">Illustrative</span></div>
        <div class="cost-bar">${segs
          .filter(s => s[1] > 0)
          .map(s => `<span style="flex:${s[1]};background:${s[2]}" title="${s[0]} €${s[1]}"></span>`)
          .join('')}</div>
        <div class="breakdown">${segs.map(s => `<div><span class="row" style="gap:8px"><i class="legend-dot" style="background:${s[2]}"></i>${s[0]}</span><span>€${s[1]}</span></div>`).join('')}<div class="total"><span>Total estimate</span><span>€${c.total}</span></div></div>
      </div>
      <div class="card pad"><div class="card-head"><h3>${ic('users', 17)} Travel together</h3></div>
        <p class="small muted" style="margin-bottom:12px">Other Erasmus students are interested in this destination.</p>
        ${wanting
          .slice(0, 4)
          .map(
            s =>
              `<div class="mini-person">${avatar(s, 'av-sm')}<div class="grow" style="min-width:0"><button class="bold small" data-a="person" data-id="${s.id}">${s.name}</button> <span class="cc-badge">${s.cc}</span><div class="xs subtle ellipsis">${
                sharedWith(s).length
                  ? 'Shares ' +
                    sharedWith(s)
                      .slice(0, 2)
                      .map(i => INT[i].label.split(' ')[0].toLowerCase())
                      .join(', ')
                  : s.uni
              }</div></div>${connectBtn(s, true)}</div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="card pad" style="background:linear-gradient(135deg,var(--blue-soft),var(--green-soft))">
      <div class="between" style="flex-wrap:wrap"><div><h3>Don't travel alone</h3><p class="small muted mt-4">${t.wanting.length ? `${STU[t.wanting[0]].name}'s group is going to ${esc(t.dest)} soon.` : 'Start a group and invite students who share your interests.'}</p></div>
      <div class="row-wrap">
        ${t.wanting.length ? `<button class="btn ${inGroup ? 'on' : 'btn-primary'}" data-a="join-trip-group" data-id="${esc(t.key)}">${ic(inGroup ? 'check' : 'users', 15)} ${inGroup ? 'In their group' : 'Join their group'}</button>` : ''}
        <button class="btn btn-ghost" data-a="create-travel-group">${ic('plus', 15)} Create a travel group</button>
        <button class="btn btn-ghost" data-a="invite">${ic('userPlus', 15)} Invite friends</button>
        <button class="btn ${saved ? 'on' : 'btn-blue'}" data-a="save-trip">${ic(saved ? 'check' : 'bookmark', 15)} ${saved ? 'Trip saved' : 'Save this trip'}</button>
      </div></div>
    </div>
  </div>`;
}

export function savedTripsHtml() {
  if (!S.trips.length)
    return `<p class="small muted">No saved trips yet. Generate one and press <b>Save this trip</b>.</p>`;
  return `<div class="stack-sm">${S.trips
    .map(
      t => `<div class="saved-trip">${cover(t.art)}<div class="grow" style="min-width:0"><b class="ellipsis" style="display:block">${esc(t.dest)} · ${t.durLabel}</b><span class="xs subtle">${fmtDate(t.date)} · €${t.costs.total}${t.group ? ' · ' + esc(t.group) : ''}</span></div>
    <button class="btn btn-sm btn-ghost btn-icon" data-a="trip" data-id="${t.id}" title="Open">${ic('eye', 15)}</button><button class="btn btn-sm btn-text btn-icon" data-a="del-trip" data-id="${t.id}" title="Remove">${ic('trash', 15)}</button></div>`,
    )
    .join('')}</div>`;
}

export function plannerPage() {
  if (!ui.plan) ui.plan = defaultPlan();
  const p = ui.plan;
  const dests = [...Object.keys(DESTS).filter(d => d !== city()), 'Other'];
  const pills = (arr, f, multi) =>
    arr
      .map(o => {
        const on = multi ? p[f].includes(o[0]) : p[f] === o[0];
        return `<button class="pill ${on ? 'active' : ''}" data-a="plan-set" data-f="${f}" data-v="${o[0]}" ${multi ? 'data-multi="1"' : ''} aria-pressed="${on}">${multi && on ? ic('check', 13, '', 2.6) : ''}${o[1]}</button>`;
      })
      .join('');
  return `
  <div class="page-head"><div><div class="eyebrow">${ic('plane', 14)} Travel planner</div><h1>Plan your next adventure.</h1><p>Tell us what you want to experience. We'll help you build your trip.</p></div></div>
  <div class="planner">
    <div class="plan-form stack">
      <div class="card pad-lg">
        <div class="field"><span class="label">Destination</span><div class="opt-pills">${pills(
          dests.map(d => [d, d]),
          'dest',
        )}</div>
          ${p.dest === 'Other' ? `<input class="input mt-8" data-in="plan-other" value="${esc(p.other)}" placeholder="Type a city, e.g. Bratislava">` : ''}</div>
        <div class="field"><span class="label">Duration</span><div class="opt-pills">${pills(DURATIONS, 'dur')}</div></div>
        <div class="field"><span class="label">Travel budget</span><div class="opt-pills">${pills(TRIP_BUDGETS, 'budget')}</div></div>
        <div class="field"><span class="label">What do you want to experience?</span><div class="opt-pills">${pills(PLAN_INTERESTS, 'interests', true)}</div><span class="hint">Pre-filled from your profile — tweak freely.</span></div>
        <div class="field"><span class="label">Travel style</span><div class="grid g3" style="gap:8px">${STYLES.map(s => `<button class="opt ${p.style === s[0] ? 'active' : ''}" style="min-height:0;padding:12px;gap:2px" data-a="plan-set" data-f="style" data-v="${s[0]}"><b style="font-size:13px">${s[1]}</b><small style="font-size:11px">${s[2]}</small></button>`).join('')}</div></div>
        <div class="field"><label for="planDate">Departure date</label><input id="planDate" class="input" type="date" data-in="plan-date" value="${p.date}" min="${iso(TODAY)}"></div>
        <button class="gen-btn" data-a="generate">${ic('sparkles', 19)} Generate My Personalised Trip</button>
      </div>
      <div class="card pad"><div class="card-head"><h3>${ic('bookmark', 16)} Saved trips</h3><span class="tag">${S.trips.length}</span></div>${savedTripsHtml()}</div>
    </div>
    <div id="planOut">${planOut()}</div>
  </div>`;
}

export function runGenerate(scroll) {
  if (!$('#planOut')) return; // the student already left the page
  const p = ui.plan;
  if (p.dest === 'Other' && !p.other.trim()) {
    toast('Type a destination name first.', 'warn');
    $('[data-in="plan-other"]')?.focus();
    return;
  }
  ui.planState = 'loading';
  $('#planOut').innerHTML = planOut();
  if (scroll || window.innerWidth < 980) $('#planOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
  let i = 0;
  const tick = () => {
    const steps = $$('#loadSteps .load-step');
    if (!steps.length) {
      ui.trip = buildTrip(p);
      ui.planState = 'result';
      return;
    }
    steps.forEach((s, k) => {
      s.className = 'load-step ' + (k < i ? 'done' : k === i ? 'cur' : '');
    });
    if (i < LOAD_STEPS.length) {
      i++;
      setTimeout(tick, 620);
    } else {
      ui.trip = buildTrip(p);
      ui.planState = 'result';
      if (route() === 'planner') {
        $('#planOut').innerHTML = planOut();
      }
    }
  };
  setTimeout(tick, 80);
}

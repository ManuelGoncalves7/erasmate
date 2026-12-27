/* Onboarding questionnaire. */
import { cover } from '../components/art.js';
import { optCard } from '../components/cards.js';
import { ic, logoMark } from '../components/icons.js';
import { CITIES } from '../data/cities.js';
import { INTERESTS, INT } from '../data/interests.js';
import { BUDGETS, FREQS, GROUP_SIZES, SOCIALS, WELL } from '../data/options.js';
import { cityInfo } from '../services/city.js';
import { invalidateItems } from '../services/items.js';
import { persona, recommended, peopleRanked } from '../services/recommendations.js';
import { bestTrips } from '../services/travel.js';
import { S } from '../state/store.js';
import { relDay } from '../utils/dates.js';
import { $, esc } from '../utils/dom.js';
import { clone } from '../utils/helpers.js';

export let ob = null;

export const OB_STEPS = 5;

export function openOnboarding(step = 0) {
  ob = { step: S.onboarded && step === 0 ? 1 : step, d: clone(S.profile), editing: S.onboarded };
  let el = $('#onb');
  if (!el) {
    el = document.createElement('div');
    el.id = 'onb';
    el.className = 'onb';
    document.body.appendChild(el);
  }
  document.body.style.overflow = 'hidden';
  renderOnb();
}

export function closeOnboarding() {
  $('#onb')?.remove();
  ob = null;
  document.body.style.overflow = '';
}

export function obValid() {
  const d = ob.d;
  if (ob.step === 0) return !!d.name.trim();
  if (ob.step === 1) return !!d.city.trim() && (CITIES[d.city] || !!(d.country || '').trim());
  if (ob.step === 2) return d.interests.length > 0;
  if (ob.step === 3) return d.budget && d.freq && d.group;
  if (ob.step === 4) return d.social.length > 0;
  return true;
}

export function renderOnb() {
  const d = ob.d,
    s = ob.step,
    el = $('#onb');
  const lbl = (arr, k) => (arr.find(x => x[0] === k) || [])[1] || '—';
  let body;
  if (s === 0) {
    body = `<div class="eyebrow">${ic('sparkles', 14)} Welcome</div>
      <h1>Your Erasmus. Your People. Your Experience.</h1>
      <p class="lead">ERASMATE is your companion abroad: personalised trips and activities, a community of students who share your interests, and gentle tools to look after yourself. It takes about a minute to set up.</p>
      <div class="pillars">
        <div class="pillar"><div class="oi tag-blue">${ic('plane', 22)}</div><h3>Plan & discover</h3><p>Trips, places and activities matched to your interests and budget.</p></div>
        <div class="pillar"><div class="oi tag-green">${ic('users', 22)}</div><h3>Meet your people</h3><p>Join groups, find teammates and travel buddies with shared interests.</p></div>
        <div class="pillar"><div class="oi tag-lav">${ic('heart', 22)}</div><h3>Feel good abroad</h3><p>Private check-ins, small goals and support when you need it.</p></div>
      </div>
      <div class="field mt-24" style="max-width:360px"><label for="obName">What should we call you?</label><input class="input" id="obName" data-ob="name" value="${esc(d.name)}" placeholder="Your first name" autocomplete="given-name"></div>`;
  } else if (s === 1) {
    body = `<div class="eyebrow">${ic('pin', 14)} Destination</div><h1>Where are you going for your Erasmus?</h1><p class="lead">We'll tailor places, events and trip ideas to your host city. You can change this any time.</p>
      <div class="opt-grid">${Object.entries(CITIES)
        .map(
          ([n, c]) =>
            `<button class="opt city ${d.city === n ? 'active' : ''}" data-a="ob-city" data-v="${n}" aria-pressed="${d.city === n}">${cover(c.art)}<span class="tick">${ic('check', 13, '', 3)}</span><span class="ob"><b>${n}</b><small>${c.country} · ${c.tagline}</small></span></button>`,
        )
        .join('')}
        <button class="opt ${!CITIES[d.city] ? 'active' : ''}" data-a="ob-city" data-v="__other"><span class="tick">${ic('check', 13, '', 3)}</span><span class="oi tag-lav">${ic('globe', 20)}</span><span><b>Other destination</b><br><small>Anywhere else in Europe</small></span></button>
      </div>
      ${!CITIES[d.city] ? `<div class="form-grid mt-16" style="max-width:520px"><div class="field"><label>City</label><input class="input" data-ob="city" value="${esc(d.city)}" placeholder="e.g. Vienna"></div><div class="field"><label>Country</label><input class="input" data-ob="country" value="${esc(d.country)}" placeholder="e.g. Austria"></div></div>` : ''}`;
  } else if (s === 2) {
    body = `<div class="eyebrow">${ic('sparkles', 14)} Interests</div><h1>What does your ideal Erasmus experience look like?</h1><p class="lead">Pick as many as you like. These drive your activity, people and trip recommendations. <b class="nowrap">${d.interests.length} selected</b></p>
      <div class="opt-grid">${INTERESTS.map(i => optCard(d.interests.includes(i.k), `data-a="ob-toggle" data-f="interests" data-v="${i.k}"`, i.icon, i.c, i.label, i.d)).join('')}</div>`;
  } else if (s === 3) {
    body = `<div class="eyebrow">${ic('wallet', 14)} Budget & travel</div><h1>How much would you like to spend on travelling and activities?</h1><p class="lead">We'll keep recommendations within your range. Figures are only used on your device.</p>
      <div class="opt-grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${BUDGETS.map(b => optCard(d.budget === b[0], `data-a="ob-set" data-f="budget" data-v="${b[0]}"`, null, '', b[1], b[0] === 'flex' ? 'Show me everything' : 'Monthly')).join('')}</div>
      <div class="q-block"><h3>How often would you like to travel?</h3><div class="opt-pills">${FREQS.map(f => `<button class="pill ${d.freq === f[0] ? 'active' : ''}" data-a="ob-set" data-f="freq" data-v="${f[0]}">${f[1]}</button>`).join('')}</div></div>
      <div class="q-block"><h3>Preferred group size</h3><div class="opt-grid" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr));margin-top:0">${GROUP_SIZES.map(g => optCard(d.group === g[0], `data-a="ob-set" data-f="group" data-v="${g[0]}"`, null, '', g[1], g[2])).join('')}</div></div>`;
  } else if (s === 4) {
    body = `<div class="eyebrow">${ic('users', 14)} Social</div><h1>How would you like to meet people?</h1><p class="lead">Choose all that feel right — we'll suggest people and groups that fit.</p>
      <div class="opt-grid">${SOCIALS.map(o => optCard(d.social.includes(o[0]), `data-a="ob-toggle" data-f="social" data-v="${o[0]}"`, o[2], 'green', o[1], '')).join('')}</div>`;
  } else if (s === 5) {
    body = `<div class="eyebrow">${ic('heart', 14)} Well-being</div><h1>What matters most to you during your Erasmus?</h1><p class="lead">Optional. This helps us suggest balanced plans and gentle reminders.</p>
      <div class="opt-grid">${WELL.map(o => optCard(d.wellbeing.includes(o[0]), `data-a="ob-toggle" data-f="wellbeing" data-v="${o[0]}"`, o[2], 'lav', o[1], '')).join('')}</div>
      <div class="privacy-note">${ic('lock', 18)}<div><b>Check-ins are optional and private by default.</b><br><span class="muted">Your mood data stays on this device and is never shared with other students. ERASMATE is not a substitute for professional support.</span></div>
        <label class="switch" style="margin-left:auto" title="Daily check-ins"><input type="checkbox" data-ob-check="checkins" ${d.checkins ? 'checked' : ''}><span></span></label></div>`;
  } else {
    const [pn, pd] = persona(d);
    invalidateItems();
    const prev = S.profile;
    S.profile = d; // preview recommendations with the new profile
    const recs = recommended('activity', 3),
      trip = bestTrips()[0];
    S.profile = prev;
    invalidateItems();
    body = `<div class="eyebrow" style="color:var(--green-ink)">${ic('check', 14)} All set</div><h1>Your Erasmus profile is ready!</h1><p class="lead">Here's what we learned, ${esc(d.name)}. Everything below shapes what you'll see across ERASMATE.</p>
      <div class="summary">
        <div class="card pad">
          <div class="sum-row"><span class="k">Destination</span><b>${esc(d.city)}, ${esc(d.country || cityInfo(d.city).country)}</b></div>
          <div class="sum-row"><span class="k">Interests</span><div class="row-wrap">${d.interests.map(i => `<span class="tag tag-${INT[i].c}">${INT[i].label}</span>`).join('')}</div></div>
          <div class="sum-row"><span class="k">Monthly budget</span><b>${lbl(BUDGETS, d.budget).replace('/month', '')}</b></div>
          <div class="sum-row"><span class="k">Travel frequency</span><b>${lbl(FREQS, d.freq)}</b></div>
          <div class="sum-row"><span class="k">Group size</span><b>${lbl(GROUP_SIZES, d.group)}</b></div>
          <div class="sum-row"><span class="k">Meeting people</span><span>${d.social.map(x => lbl(SOCIALS, x)).join(', ') || '—'}</span></div>
          <div class="sum-row"><span class="k">Well-being focus</span><span>${d.wellbeing.map(x => lbl(WELL, x)).join(', ') || '—'}</span></div>
          <button class="link-btn mt-8" data-a="ob-goto" data-v="1">${ic('edit', 14)} Edit answers</button>
        </div>
        <div class="persona"><span class="xs" style="opacity:.75;font-weight:650;letter-spacing:.06em;text-transform:uppercase">Your Erasmus persona</span><h2>${pn}</h2><p>${pd}</p>
          <ul>${trip ? `<li>${ic('check', 15)}<span>Next adventure idea: <b>${trip.dest}</b> — ${trip.durLabel.toLowerCase()} for about €${trip.costs.total}</span></li>` : ''}
          ${recs.map(r => `<li>${ic('check', 15)}<span>${esc(r.title)} · ${relDay(r.date)}</span></li>`).join('')}
          <li>${ic('check', 15)}<span>${peopleRanked().filter(p => p.interests.some(i => d.interests.includes(i))).length} students share your interests</span></li></ul></div>
      </div>`;
  }
  const done = s === 6;
  el.innerHTML = `<div class="onb-bg"></div>
    <div class="onb-top">
      <div class="row"><div class="brand-mark">${logoMark()}</div><b class="brand-name">ERASMATE</b></div>
      ${s > 0 && !done ? `<div class="onb-progress"><div class="onb-steps">${Array.from({ length: OB_STEPS }, (_, i) => `<i class="${i + 1 < s ? 'done' : i + 1 === s ? 'cur' : ''}"></i>`).join('')}</div><span class="xs subtle bold">Step ${s} of ${OB_STEPS}</span></div>` : '<div></div>'}
      ${ob.editing ? `<button class="close-fab" data-a="ob-close" aria-label="Close">${ic('x', 18)}</button>` : '<div style="width:36px"></div>'}
    </div>
    <div class="onb-main"><div class="onb-card" key="${s}">${body}</div></div>
    <div class="onb-foot"><div class="onb-foot-inner">
      ${s > 0 ? `<button class="btn btn-ghost" data-a="ob-back">${ic('chevL', 16)} Back</button>` : `<span class="small subtle row" style="gap:6px">${ic('lock', 14)} Your answers stay on this device</span>`}
      <span class="small subtle" id="obHint" style="flex:1;text-align:center"></span>
      ${
        done
          ? `<button class="btn btn-blue btn-lg" data-a="ob-finish">Explore My Erasmus ${ic('arrowR', 17)}</button>`
          : `<button class="btn btn-primary btn-lg" data-a="ob-next" ${obValid() ? '' : 'aria-disabled="true" style="opacity:.5"'}>${s === 0 ? "Let's get started" : s === 5 ? 'See my profile' : 'Continue'} ${ic('arrowR', 17)}</button>`
      }
    </div></div>`;
  el.scrollTop = 0;
}

export function obUpdateNext() {
  const b = $('[data-a="ob-next"]');
  if (b) {
    const v = obValid();
    b.style.opacity = v ? '' : '.5';
    v ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true');
  }
}

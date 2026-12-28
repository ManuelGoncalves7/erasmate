/* Onboarding questionnaire. */
import { photoUrl } from '../components/art.js';
import { showBackdrop } from '../components/backdrop.js';
import { cityPicker, filterCities } from '../components/city-picker.js';
import { ic, logoMark } from '../components/icons.js';
import { ANSWER_PHOTOS, cityPhoto, OTHER_CITY_PHOTO } from '../data/backgrounds.js';
import { CITIES } from '../data/cities.js';
import { INTERESTS } from '../data/interests.js';
import { BUDGETS, FREQS, GROUP_SIZES, SOCIALS, WELL } from '../data/options.js';
import { invalidateItems } from '../services/items.js';
import { recommended, peopleRanked } from '../services/recommendations.js';
import { bestTrips, tripTitle } from '../services/travel.js';
import { S } from '../state/store.js';
import { answerList } from './profile.js';
import { welcomeHtml } from './welcome.js';
import { relDay } from '../utils/dates.js';
import { $, esc } from '../utils/dom.js';
import { updateLayers } from '../utils/focus.js';
import { clone } from '../utils/helpers.js';

export let ob = null;

/* The step on the screen now */
let drawn = null;

export const OB_STEPS = 5;

export function openOnboarding(step = 0) {
  ob = { step: S.onboarded && step === 0 ? 1 : step, d: clone(S.profile), editing: S.onboarded };
  let el = $('#onb');
  if (!el) {
    el = document.createElement('div');
    el.id = 'onb';
    el.className = 'onb';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Set up your profile');
    el.innerHTML = `<div class="backdrop" id="backdrop"></div>
      <div class="onb-panel" id="onbPanel"></div>
      <p class="backdrop-caption photo-credit" id="backdropCaption"></p>`;
    document.body.appendChild(el);
  }
  document.body.style.overflow = 'hidden';
  updateLayers();
  renderOnb();
}

export function closeOnboarding() {
  $('#onb')?.remove();
  ob = drawn = null;
  document.body.style.overflow = '';
  updateLayers();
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

/* The answer that chooses the photo of each step. In a list, the last one picked. */
const STEP_FIELD = { 2: 'interests', 3: 'budget', 4: 'social', 5: 'wellbeing' };

export function photoFor(field, value) {
  if (field === 'city') return CITIES[value] ? cityPhoto(value) : OTHER_CITY_PHOTO;
  return ANSWER_PHOTOS[field]?.[value];
}

/* Changes the photo to match an answer, or to match the step when there is no answer yet. */
export function updatePhoto(field = STEP_FIELD[ob.step] || 'city') {
  const answer = ob.d[field];
  const value = Array.isArray(answer) ? answer.at(-1) : answer;
  const photo = photoFor(field, value) || Object.values(ANSWER_PHOTOS[field])[0];
  showBackdrop(photo, field === 'city' && CITIES[value] ? esc(value) : '');
}

/* An answer with a photo, like the cities of the first step. */
function photoOption(field, value, selected, title, text = '') {
  return `<button type="button" class="opt photo-opt ${selected ? 'active' : ''}" data-a="ob-toggle" data-f="${field}" data-v="${value}" aria-pressed="${selected}">
    <span class="cover"><img class="photo" src="${photoUrl('bg-' + photoFor(field, value), true)}" alt="" loading="lazy" decoding="async"></span>
    <span class="tick">${ic('check', 13, '', 3)}</span><span class="ob"><span class="opt-title">${title}</span>${text ? `<span class="opt-desc">${text}</span>` : ''}</span></button>`;
}

/* A question with one answer, as a row of buttons. */
function choice(field, question, options) {
  return `<fieldset class="choice"><legend id="choice-${field}">${question}</legend><div class="opt-pills" role="radiogroup" aria-labelledby="choice-${field}">${options
    .map(
      ([v, text, more]) =>
        `<button type="button" class="pill ${ob.d[field] === v ? 'active' : ''}" role="radio" data-a="ob-set" data-f="${field}" data-v="${v}" aria-checked="${ob.d[field] === v}">${text}${typeof more === 'string' && v !== 'any' ? ` <span class="opt-meta">${more}</span>` : ''}</button>`,
    )
    .join('')}</div></fieldset>`;
}

const heading = (title, text) => `<h1>${title}</h1><p class="lead">${text}</p>`;

function cityStep(d) {
  const other = !CITIES[d.city];
  return `${heading('Where are you going for your Erasmus?', 'Places, events and trips depend on your city. You can change it later.')}
    ${cityPicker(d.city, 'ob-city', `<button type="button" class="opt other ${other ? 'active' : ''}" role="radio" data-a="ob-city" data-v="__other" aria-checked="${other}"><span class="tick">${ic('check', 13, '', 3)}</span><span class="ob"><span class="opt-title">Another city</span><span class="opt-desc">Anywhere in Europe</span></span></button>`)}
    ${other ? `<div class="form-grid mt-16"><div class="field"><label for="obCity">City</label><input class="input" id="obCity" data-ob="city" value="${esc(d.city)}" placeholder="Lyon"></div><div class="field"><label for="obCountry">Country</label><input class="input" id="obCountry" data-ob="country" value="${esc(d.country)}" placeholder="France"></div></div>` : ''}`;
}

const interestStep =
  d => `${heading('What do you like?', 'Pick as many as you want. We use them to choose activities, people and trips.')}
  <fieldset class="choice-group"><legend class="sr-only">Interests</legend><div class="opt-grid">${INTERESTS.map(i => photoOption('interests', i.k, d.interests.includes(i.k), i.label, i.d)).join('')}</div></fieldset>`;

const budgetStep =
  () => `${heading('How do you like to travel?', 'We keep trips and activities inside your budget.')}
  ${choice('budget', 'How much can you spend each month?', BUDGETS)}
  ${choice('freq', 'How often do you want to travel?', FREQS)}
  ${choice('group', 'How many people do you like to go with?', GROUP_SIZES)}`;

const socialStep =
  d => `${heading('How do you want to meet people?', 'Pick everything that sounds like you.')}
  <fieldset class="choice-group"><legend class="sr-only">How you want to meet people</legend><div class="opt-grid">${SOCIALS.map(([v, text]) => photoOption('social', v, d.social.includes(v), text)).join('')}</div></fieldset>`;

const wellbeingStep = d => `${heading('What matters to you this semester?', 'You can skip this one.')}
  <fieldset class="choice-group"><legend class="sr-only">What matters to you this semester</legend><div class="opt-grid">${WELL.map(([v, text]) => photoOption('wellbeing', v, d.wellbeing.includes(v), text)).join('')}</div></fieldset>
  <div class="setting checkins"><div class="grow"><b>Ask me how I am each day</b><p class="small muted">Your answers stay on this device. ERASMATE does not replace professional help.</p></div>
    <label class="switch"><input type="checkbox" aria-label="Ask me how I am each day" data-ob-check="checkins" ${d.checkins ? 'checked' : ''}><span></span></label></div>`;

/* The last step shows what the answers already found. */
function summaryStep(d) {
  invalidateItems();
  const prev = S.profile;
  S.profile = d; // preview the suggestions with the new profile
  const first = recommended('activity', 1)[0],
    trip = bestTrips()[0],
    alike = peopleRanked().filter(p => p.interests.some(i => d.interests.includes(i))).length;
  S.profile = prev;
  invalidateItems();
  const found = [
    first && ['First plan', `${esc(first.title)}, ${relDay(first.date)}`],
    trip && ['First trip', `${tripTitle(trip)}, about €${trip.costs.total}`],
    alike && ['People', `${alike} students like the same things`],
  ].filter(Boolean);
  return `${heading(`${esc(d.city)} is waiting, ${esc(d.name)}`, 'This is what we found with your answers.')}
    <dl class="answers found">${found.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="section-title"><h2>Your answers</h2><button type="button" class="link-btn" data-a="ob-goto" data-v="1">Change</button></div>
    ${answerList(d)}`;
}

const STEPS = [welcomeHtml, cityStep, interestStep, budgetStep, socialStep, wellbeingStep, summaryStep];

function progress(step) {
  if (step > OB_STEPS) return '';
  const bars = Array.from(
    { length: OB_STEPS },
    (_, i) => `<span class="onb-step${i < step ? ' done' : ''}" aria-hidden="true"></span>`,
  );
  return `<div class="onb-progress"><span class="small muted">Step ${step} of ${OB_STEPS}</span><div class="onb-steps" role="progressbar" aria-label="Onboarding progress" aria-valuemin="1" aria-valuemax="${OB_STEPS}" aria-valuenow="${step}" aria-valuetext="Step ${step} of ${OB_STEPS}">${bars.join('')}</div></div>`;
}

function footer(step) {
  const next =
    step > OB_STEPS
      ? '<button type="button" class="btn btn-primary btn-lg" data-a="ob-finish">Open my dashboard</button>'
      : `<button type="button" class="btn btn-primary btn-lg" data-a="ob-next" ${obValid() ? '' : 'aria-disabled="true"'}>${step === OB_STEPS ? 'Finish' : 'Continue'}</button>`;
  return `<div class="onb-foot"><button type="button" class="btn btn-ghost btn-lg" data-a="ob-back">Back</button><p class="small" id="obHint" role="alert"></p>${next}</div>`;
}

export function renderOnb() {
  const { d, step } = ob,
    el = $('#onb'),
    panel = $('#onbPanel');
  // The same step again after a click: keep the scroll position and the search
  const same = drawn === step && $('#onbMain');
  const top = same ? $('#onbMain').scrollTop : 0,
    query = (same && $('#onb [data-in="city-q"]')?.value) || '';
  const brand = `<div class="row"><div class="brand-mark">${logoMark()}</div><b class="brand-name">ERASMATE</b></div>`;
  const close = ob.editing
    ? `<button type="button" class="icon-btn" data-a="ob-close" aria-label="Close">${ic('x', 18)}</button>`
    : '';
  el.classList.toggle('onb-welcome', step === 0);
  panel.innerHTML = `<div class="onb-top">${brand}${step ? progress(step) : ''}${close}</div>
    <div class="onb-main" id="onbMain"><div class="onb-card ${same ? '' : 'enter'}">${STEPS[step](d)}</div></div>
    ${step ? footer(step) : ''}`;
  drawn = step;
  if (query) {
    $('#onb [data-in="city-q"]').value = query;
    filterCities(query);
  }
  $('#onbMain').scrollTop = top;
  if (step && !same) updatePhoto();
}

export function obUpdateNext() {
  const b = $('[data-a="ob-next"]');
  if (!b || !ob.step) return;
  if (obValid()) b.removeAttribute('aria-disabled');
  else b.setAttribute('aria-disabled', 'true');
}

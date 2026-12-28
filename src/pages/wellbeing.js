/* Well-being page: one question, an answer that depends on it, and support that is always in sight. */
import { joinBtn, priceLabel } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { face, moodButtons } from '../components/mood.js';
import { MOOD, MOOD_MSG } from '../data/moods.js';
import { ci } from '../services/city.js';
import { isPast, item, whenStr } from '../services/items.js';
import { S } from '../state/store.js';
import { addDays, DOW, dowIdx, fmtDate, iso, parseISO, TODAY } from '../utils/dates.js';
import { esc } from '../utils/dom.js';

/* Calm activities, easy to join alone */
const EASY_PLANS = ['a15', 'a16', 'a11', 'a10'];

const go = (to, text) =>
  `<button type="button" class="text-link" data-a="wb-go" data-v="${to}">${text}</button>`;

/* ---------- Today ---------- */

function answer(mood) {
  if (!mood) return '';
  const [title, text] = MOOD_MSG[mood];
  const next = {
    low: `${go('scroll:easy', 'See an easy plan')} or ${go('scroll:support', 'find someone to talk to')}.`,
    stressed: `${go('scroll:goals', 'Choose one small thing')} or ${go('scroll:support', 'find someone to talk to')}.`,
    okay: `${go('scroll:easy', 'See an easy plan')}.`,
  }[mood];
  return `<div class="wb-answer" role="status"><h2>${title}</h2><p>${text}</p>${next ? `<p>${next}</p>` : ''}</div>`;
}

/* ---------- Week ---------- */

function weekSummary(logged) {
  if (!logged.length) return 'Your answers will appear here, one for each day.';
  const average = logged.reduce((sum, d) => sum + MOOD[S.moods[d]].v, 0) / logged.length;
  if (average >= 4) return 'Mostly good days.';
  if (average >= 3) return 'Some good days and some harder ones. That is normal when you live abroad.';
  return 'It has been a hard week. You do not have to deal with it alone.';
}

function week() {
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(TODAY, i - 6)));
  return `<section><h2>Your last 7 days</h2>
    <ol class="wb-week">${days
      .map(d => {
        const mood = S.moods[d],
          label = mood ? MOOD[mood].label : 'No answer';
        return `<li title="${fmtDate(d)}: ${label}">${mood ? face(mood) : '<i></i>'}<span>${d === iso(TODAY) ? 'Today' : DOW[dowIdx(parseISO(d))]}</span><span class="sr-only">${label}</span></li>`;
      })
      .join('')}</ol>
    <p class="muted">${weekSummary(days.filter(d => S.moods[d]))}</p></section>`;
}

/* ---------- Ideas, goals and plans ---------- */

function ideas() {
  return `<section><h2>When a day is hard</h2>
    <dl class="wb-ideas">
      <div><dt>You feel lonely</dt><dd>Go to something small, where you can leave when you want. ${go('scroll:easy', 'These are easy to join alone')}.</dd></div>
      <div><dt>You have too much to do</dt><dd>Write down one thing for today and leave the rest. ${go('scroll:goals', 'Add it to your list')}.</dd></div>
      <div><dt>You miss home</dt><dd>Call someone you love, or ${go('com:messages', 'write to another student')}. They probably miss home too.</dd></div>
      <div><dt>It is hard to fit in</dt><dd>It takes time for everyone. ${go('com:groups', 'Join a group')} and you will see the same faces again.</dd></div>
    </dl></section>`;
}

function goals() {
  const done = S.goals.filter(g => g.done).length;
  return `<section id="goals"><h2>Small things for this week</h2>
    ${S.goals.length ? `<p class="muted">${done} of ${S.goals.length} done. There is no score.</p>` : ''}
    <ul class="wb-goals">${S.goals
      .map(
        g =>
          `<li class="goal ${g.done ? 'done' : ''}"><button type="button" class="check" data-a="goal" data-id="${g.id}" role="checkbox" aria-checked="${g.done}" aria-label="${esc(g.text)}">${ic('check', 14, '', 3)}</button><span class="gt grow">${esc(g.text)}</span><button type="button" class="btn btn-sm btn-text btn-icon" data-a="del-goal" data-id="${g.id}" aria-label="Remove ${esc(g.text)}">${ic('x', 14)}</button></li>`,
      )
      .join('')}</ul>
    <form class="wb-add" data-form="goal"><label class="sr-only" for="goalText">New goal</label><input class="input" id="goalText" name="g" placeholder="Something small you want to do" maxlength="70"><button class="btn btn-ghost" type="submit">Add</button></form></section>`;
}

function easyPlans() {
  const plans = EASY_PLANS.map(item)
    .filter(i => i && !isPast(i))
    .slice(0, 3);
  if (!plans.length) return '';
  return `<section id="easy"><h2>Easy plans</h2>
    <p class="muted">Small groups. You can go alone and leave early.</p>
    <ul class="plain-list">${plans
      .map(
        i =>
          `<li class="wb-plan"><div class="grow"><button type="button" class="bold" data-a="open" data-id="${i.id}">${esc(i.title)}</button><span class="small muted">${whenStr(i)}, ${priceLabel(i).toLowerCase()}</span></div>${joinBtn(i)}</li>`,
      )
      .join('')}</ul></section>`;
}

/* ---------- Support ---------- */

function support() {
  return `<aside class="wb-support" id="support" aria-labelledby="supportTitle">
    <h2 id="supportTitle">Talk to someone</h2>
    <p class="wb-emergency"><a href="tel:112">Call 112</a> if you or someone else is in danger. It is free and works across the EU.</p>
    <h3>Counselling at your university</h3>
    <p>Many universities offer free and confidential sessions. The international office at ${esc(ci().host)} can tell you how to book.</p>
    <h3>International office and ESN</h3>
    <p>They help with practical problems, such as housing, documents or classes, and with settling in.</p>
    <h3>A doctor or psychologist</h3>
    <p>A student health centre or GP can send you to someone who speaks English. Your insurance or European Health Insurance Card may cover part of the cost.</p>
    <p class="wb-notice"><b>ERASMATE does not replace professional help.</b> It does not diagnose or give medical advice. If things feel heavy for more than two weeks, please talk to a professional.</p>
  </aside>`;
}

export function wellbeingPage() {
  const mood = S.moods[iso(TODAY)];
  return `<div class="wb">
    <header class="wb-today">
      <h1>How are you today, ${esc(S.profile.name)}?</h1>
      <p class="muted">Only you can see your answer. It stays on this device. ${go('scroll:support', 'I need to talk to someone')}</p>
      ${moodButtons()}
      ${answer(mood)}
    </header>
    <div class="wb-main">${week()}${ideas()}${easyPlans()}${goals()}</div>
    ${support()}
  </div>`;
}

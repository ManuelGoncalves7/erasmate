/* Well-being page. */
import { cover } from '../components/art.js';
import { joinBtn } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { moodCard, face } from '../components/mood.js';
import { MOOD } from '../data/moods.js';
import { ci } from '../services/city.js';
import { item, whenStr, going } from '../services/items.js';
import { S } from '../state/store.js';
import { iso, addDays, TODAY, fmtDate, DOW, dowIdx, parseISO } from '../utils/dates.js';
import { esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

export function wellbeingPage() {
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(TODAY, i - 6)));
  const logged = days.filter(d => S.moods[d]);
  const avg = logged.length ? logged.reduce((s, d) => s + MOOD[S.moods[d]].v, 0) / logged.length : 0;
  const summary = !logged.length
    ? 'No check-ins yet this week.'
    : avg >= 4
      ? 'Mostly positive this week — lovely to see.'
      : avg >= 3
        ? 'A mixed week, which is completely normal abroad.'
        : "It's been a tougher week. Be kind to yourself — small steps count.";
  const gDone = S.goals.filter(g => g.done).length;
  const lowIds = ['a16', 'a11', 'a15', 'a10'];
  const insights = [
    [
      'Feeling lonely?',
      'Consider joining a sports activity or international dinner to meet people in a relaxed environment.',
      'users',
      'green',
      'Find a relaxed activity',
      ['nav', 'discover'],
    ],
    [
      'Feeling stressed?',
      'Try taking a break, going for a walk or organising your tasks into smaller steps.',
      'leaf',
      'lav',
      'Set a small goal',
      ['scroll', 'goals'],
    ],
    [
      'Missing home?',
      'Consider scheduling a call with family or connecting with other international students who may share similar experiences.',
      'home2',
      'amber',
      'Talk to someone',
      ['com', 'messages'],
    ],
    [
      'Difficulties adapting?',
      'Discover student communities and local university support resources.',
      'compass',
      'blue',
      'See resources',
      ['scroll', 'resources'],
    ],
  ];
  return `
  <section class="wb-hero">
    <span class="blob" style="width:220px;height:220px;right:-40px;top:-60px;background:radial-gradient(circle,rgba(141,123,228,.35),transparent 70%)"></span>
    <span class="blob" style="width:180px;height:180px;right:160px;bottom:-90px;background:radial-gradient(circle,rgba(75,191,138,.3),transparent 70%)"></span>
    <div class="eyebrow" style="color:var(--lav-ink)">${ic('heart', 14)} Well-being</div>
    <h1>Your well-being matters.</h1>
    <p>Erasmus is an adventure, but it's okay to have difficult days too. Everything on this page is private to you.</p>
    <div class="row-wrap mt-16"><span class="tag tag-lav">${ic('lock', 12)} Private by default</span><span class="tag">${ic('shield', 12)} Never shared with other students</span></div>
  </section>

  <div class="grid g2">
    ${moodCard(true)}
    <div class="card pad"><div class="card-head"><h3>${ic('trend', 17)} Your last 7 days</h3><span class="xs subtle">${logged.length}/7 check-ins</span></div>
      <div class="chart" role="img" aria-label="Mood over the last seven days">${days
        .map(d => {
          const m = S.moods[d],
            today = d === iso(TODAY);
          return `<div class="bar-col ${today ? 'today' : ''}" title="${fmtDate(d)}${m ? ': ' + MOOD[m].label : ''}">
        ${m ? `${face(m)}<div class="bar" style="height:${(MOOD[m].v / 5) * 100}px;background:${MOOD[m].color};opacity:${today ? 1 : 0.8}"></div>` : `<div class="bar-empty"></div>`}<small>${today ? 'Today' : DOW[dowIdx(parseISO(d))]}</small></div>`;
        })
        .join('')}</div>
      <p class="small muted mt-12">${summary}</p>
    </div>
  </div>

  <div class="section-title"><h2>Gentle suggestions</h2><span class="xs subtle">Ideas, not diagnoses</span></div>
  <div class="grid g4">${insights.map(([t, d, icn, c, cta, to]) => `<div class="insight"><span class="oi tag-${c}">${ic(icn, 20)}</span><h3>${t}</h3><p>${d}</p><button class="link-btn" style="margin-top:auto" data-a="wb-go" data-v="${to.join(':')}">${cta} ${ic('chevR', 13)}</button></div>`).join('')}</div>

  <div class="grid g2 mt-24">
    <div class="card pad" id="goals"><div class="card-head"><div><h3>${ic('target', 17)} Weekly well-being goals</h3><p class="xs subtle mt-4">Small, kind goals. Tick them off as you go.</p></div><div class="ring" style="--p:${S.goals.length ? Math.round((gDone / S.goals.length) * 100) : 0}" data-label="${gDone}/${S.goals.length}"></div></div>
      ${S.goals.map(g => `<div class="goal ${g.done ? 'done' : ''}"><button class="check" data-a="goal" data-id="${g.id}" aria-label="Toggle goal" aria-pressed="${g.done}">${ic('check', 14, '', 3)}</button><span class="subtle">${ic(g.icon || 'target', 16)}</span><span class="gt grow">${esc(g.text)}</span><button class="btn btn-sm btn-text btn-icon del" data-a="del-goal" data-id="${g.id}" aria-label="Remove goal">${ic('x', 14)}</button></div>`).join('')}
      <form class="row mt-12" data-form="goal"><input class="input" name="g" placeholder="Add your own goal…" maxlength="70" style="height:38px"><button class="btn btn-ghost" type="submit">${ic('plus', 15)} Add</button></form>
      ${gDone === S.goals.length && S.goals.length ? `<div class="note ok mt-12">${ic('sparkles', 16)}<span>All goals done this week. That's genuinely great.</span></div>` : ''}
    </div>
    <div class="card pad"><div class="card-head"><div><h3>${ic('users', 17)} Would you like to meet new people this week?</h3><p class="xs subtle mt-4">Low-pressure plans — go if you feel like it, skip if you don't.</p></div></div>
      <div class="stack-sm">${lowIds
        .map(item)
        .filter(Boolean)
        .map(
          i =>
            `<div class="low-act">${cover(i.art)}<div class="grow" style="min-width:0"><button class="bold small ellipsis" style="display:block;text-align:left" data-a="open" data-id="${i.id}">${esc(i.title)}</button><span class="xs subtle">${whenStr(i)} · ${euro(i.cost)} · ${going(i)} going</span></div>${joinBtn(i)}</div>`,
        )
        .join('')}</div>
    </div>
  </div>

  <div class="section-title" id="resources"><h2>Where to find support</h2></div>
  <div class="grid g2">
    ${[
      [
        'University counselling services',
        `${esc(ci().host)} and most host universities offer free, confidential counselling to exchange students. Your international office can explain how to book.`,
        'school',
        'lav',
      ],
      [
        'International student support office',
        "Your host university's international relations office and local ESN section help with practical and social challenges of living abroad.",
        'globe',
        'blue',
      ],
      [
        'Local mental health professionals',
        'Your student health centre or a GP can refer you to English-speaking professionals. Your health insurance or EHIC may cover part of the cost.',
        'hospital',
        'green',
      ],
      [
        'Emergency services — 112',
        'If you or someone else is in immediate danger, call <b>112</b>, the free emergency number that works across the EU.',
        'phone',
        'rose',
      ],
    ]
      .map(
        ([t, d, icn, c]) =>
          `<div class="resource"><span class="oi tag-${c}">${ic(icn, 20)}</span><div><h3>${t}</h3><p class="small muted mt-4">${d}</p></div></div>`,
      )
      .join('')}
  </div>
  <div class="disclaimer mt-16">${ic('info', 20, 'subtle')}<div><b>ERASMATE is not a substitute for professional mental health support.</b><p class="small muted mt-4">We don't diagnose or give medical advice. Your mood check-ins are stored only on this device and are never shared with other students. If things feel heavy for more than a couple of weeks, please reach out to a professional — asking for help is a strong thing to do.</p></div></div>`;
}

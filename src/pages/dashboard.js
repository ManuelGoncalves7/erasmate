/* Dashboard page. */
import { cover } from '../components/art.js';
import { avatar } from '../components/avatar.js';
import { evChip, catTag, joinBtn, connectBtn } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { moodCard } from '../components/mood.js';
import { INT } from '../data/interests.js';
import { monthlyBudget, spending } from '../services/budget.js';
import { weekItems } from '../services/calendar.js';
import { ci } from '../services/city.js';
import { allItems, isJoined, going, whenStr } from '../services/items.js';
import {
  recommended,
  upcoming,
  score,
  sharedTags,
  peopleRanked,
  matchPct,
  sharedWith,
} from '../services/recommendations.js';
import { bestTrips } from '../services/travel.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { WEEK0, parseISO, iso, TODAY, DOW, dowIdx, relDay } from '../utils/dates.js';
import { esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

export function dashboardPage() {
  const p = S.profile,
    c = ci(),
    h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const trips = bestTrips(),
    t = trips[ui.heroIdx % trips.length];
  const week = weekItems(WEEK0);
  const recs = recommended('activity', 4);
  const picked = upcoming(allItems())
    .filter(i => !isJoined(i.id) && i.kind === 'activity')
    .sort((a, b) => score(b) - score(a))[0];
  const pickedTags = picked ? sharedTags(picked).map(x => INT[x].label.toLowerCase()) : [];
  const ppl = peopleRanked()
    .filter(s => S.connections[s.id] !== 'connected')
    .slice(0, 3);
  const mb = monthlyBudget(),
    sp = spending(),
    pct = Math.min(100, Math.round((sp.total / mb) * 100));
  const plans = week.reduce((n, d) => n + d.items.length, 0);
  return `
  <div class="hello">
    <div><h1>${greet}, ${esc(p.name)} 👋</h1><p>Your Erasmus adventure is looking exciting this week — ${plans} plans lined up in ${esc(p.city)}.</p></div>
    <div class="weather" title="Illustrative weather — not live data">
      <div class="wi">${ic(c.temp > 12 ? 'sun' : 'cloudSun', 22)}</div>
      <div><div class="t">${c.temp}°C</div><div class="xs muted">${c.cond} · ${esc(p.city)}</div></div>
      <span class="tag" style="margin-left:4px">Illustrative</span>
    </div>
  </div>

  <div class="layout">
    <div class="stack">
      <section class="hero">
        ${cover(t.art)}
        <div class="hero-inner">
          <span class="tag tag-dark" style="align-self:flex-start">${ic('sparkles', 13)} Your next adventure · ${t.match}% match</span>
          <h2>Your next adventure: ${esc(t.dest)}</h2>
          <p>Based on your interests in ${p.interests
            .slice(0, 2)
            .map(i => INT[i].label.toLowerCase())
            .join(' and ')}, we found a ${t.durLabel.toLowerCase()} trip that might be perfect for you.</p>
          <div class="hero-stats">
            <div class="hero-stat"><b>€${t.costs.total}</b><span>Estimated cost</span></div>
            <div class="hero-stat"><b>${t.days} day${t.days > 1 ? 's' : ''}</b><span>Duration</span></div>
            <div class="hero-stat"><b>${t.wanting.length}</b><span>Students interested</span></div>
          </div>
          <div class="row-wrap"><button class="btn btn-white" data-a="explore-trip" data-id="${esc(t.key)}">Explore trip ${ic('arrowR', 16)}</button><button class="btn btn-ghost" data-a="hero-next">${ic('refresh', 15)} Show another idea</button></div>
        </div>
      </section>

      <section>
        <div class="section-title"><h2>Your week at a glance</h2><button class="link-btn" data-a="nav" data-to="myerasmus">Open planner ${ic('chevR', 14)}</button></div>
        <div class="week">${week
          .map(d => {
            const dt = parseISO(d.date),
              today = d.date === iso(TODAY),
              past = dt < TODAY;
            return `
          <div class="day ${today ? 'today' : ''} ${past ? 'past' : ''}"><div class="day-head"><span class="dn">${today ? 'Today' : DOW[dowIdx(dt)]}</span><span class="dd">${dt.getDate()}</span></div>
          ${d.items.map(evChip).join('') || `<button class="day-empty" data-a="nav" data-to="discover">${past ? 'Free day' : '+ Find plans'}</button>`}</div>`;
          })
          .join('')}</div>
      </section>

      ${
        picked
          ? `<section class="picked">
        ${cover(picked.art)}
        <div class="grow"><span class="eyebrow" style="color:var(--green-ink)">${ic('sparkles', 14)} Picked for you</span>
          <h3 style="font-size:17px">${esc(picked.title)}</h3>
          <p class="muted mt-4">${pickedTags.length ? `You enjoy ${pickedTags.slice(0, 2).join(' and ')}. ` : ''}There's a group of students planning this ${relDay(picked.date) === 'Today' ? 'today' : relDay(picked.date).toLowerCase().startsWith('to') ? relDay(picked.date).toLowerCase() : 'on ' + relDay(picked.date)} — ${going(picked)} already in.</p>
          <div class="row-wrap mt-12"><button class="btn btn-green btn-sm" data-a="open" data-id="${picked.id}">Discover activity ${ic('arrowR', 14)}</button><span class="small muted row" style="gap:6px">${ic('euro', 14)} ${euro(picked.cost)} · ${ic('clock', 14)} ${whenStr(picked)}</span></div></div>
      </section>`
          : ''
      }

      <section>
        <div class="section-title"><h2>Recommended activities</h2><button class="link-btn" data-a="nav" data-to="discover">See all ${ic('chevR', 14)}</button></div>
        <div class="grid g2">${recs
          .map(
            it => `
          <article class="card hover-lift clickable" data-a="open" data-id="${it.id}" style="display:flex;overflow:hidden">
            ${cover(it.art, '', '', 'width:118px;flex:none')}
            <div style="padding:14px 16px;display:flex;flex-direction:column;gap:6px;min-width:0;flex:1">
              <div class="between">${catTag(it.cat)}${matchPct(it) ? `<span class="match">${matchPct(it)}%</span>` : ''}</div>
              <b class="ellipsis">${esc(it.title)}</b>
              <div class="meta"><span>${ic('clock', 13)} ${whenStr(it)}</span><span>${ic('users', 13)} ${going(it)} going · <b style="color:var(--text)">${euro(it.cost)}${it.cost ? '/person' : ''}</b></span></div>
              <div class="row mt-4">${joinBtn(it)}</div>
            </div></article>`,
          )
          .join('')}</div>
        <p class="xs subtle mt-8">All prices and availability are illustrative demo data.</p>
      </section>
    </div>

    <aside>
      ${S.profile.checkins ? moodCard(false) : `<div class="card pad"><div class="row">${ic('heart', 18, 'subtle')}<span class="small muted grow">Daily check-ins are off.</span><button class="link-btn" data-a="nav" data-to="wellbeing">Well-being</button></div></div>`}
      <div class="card pad">
        <div class="card-head"><h3>${ic('users', 17)} People you might get along with</h3></div>
        ${ppl
          .map(s => {
            const sh = sharedWith(s);
            return `<div class="mini-person">${avatar(s)}
          <div class="grow" style="min-width:0"><button class="bold" data-a="person" data-id="${s.id}">${s.name}</button> <span class="cc-badge">${s.cc}</span>
            <div class="xs subtle ellipsis">${s.country} · ${s.uni}</div>
            <div class="row-wrap mt-4">${
              sh.length
                ? sh
                    .slice(0, 2)
                    .map(
                      i =>
                        `<span class="tag tag-shared" style="height:20px;font-size:10.5px">${INT[i].label.split(' ')[0]}</span>`,
                    )
                    .join('')
                : `<span class="xs subtle">${s.interests
                    .slice(0, 2)
                    .map(i => INT[i].label.split(' ')[0])
                    .join(', ')}</span>`
            }</div></div>
          ${connectBtn(s, true)}</div>`;
          })
          .join('')}
        <button class="btn btn-ghost btn-sm btn-block mt-12" data-a="com-tab" data-v="people">Discover more people</button>
      </div>
      <div class="card pad">
        <div class="card-head"><h3>${ic('wallet', 17)} Monthly budget</h3><span class="tag">Illustrative</span></div>
        <div class="between"><span class="muted small">Spent / planned this month</span><b>€${sp.total} <span class="subtle" style="font-weight:500">/ €${mb}</span></b></div>
        <div class="progress mt-8"><span style="width:${pct}%;background:${pct > 90 ? 'var(--rose)' : pct > 70 ? 'var(--amber)' : 'var(--green)'}"></span></div>
        <div class="stat-row mt-16">
          <div class="stat"><b>€${mb}</b><span>Budget</span></div>
          <div class="stat"><b>€${sp.total}</b><span>Estimated</span></div>
          <div class="stat"><b style="color:${mb - sp.total < 0 ? 'var(--rose-ink)' : 'var(--green-ink)'}">€${mb - sp.total}</b><span>Remaining</span></div>
        </div>
        <p class="xs subtle mt-12">Activities €${sp.acts} · Trips €${sp.trips}. Based on what you've joined and planned.</p>
      </div>
    </aside>
  </div>`;
}

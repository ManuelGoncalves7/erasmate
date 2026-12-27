/* My Erasmus page: calendar and saved plans. */
import { cover, art } from '../components/art.js';
import { evChip, listRow, emptyState, joinBtn } from '../components/cards.js';
import { ic } from '../components/icons.js';
import { weekItems } from '../services/calendar.js';
import { placesFor, city } from '../services/city.js';
import { item, isPast, whenStr, allItems, isJoined } from '../services/items.js';
import { upcoming } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { addDays, WEEK0, parseISO, TODAY, MON, iso, DOW, relDay, fmtDate } from '../utils/dates.js';
import { esc } from '../utils/dom.js';
import { euro } from '../utils/helpers.js';

export function myerasmusPage() {
  const m = ui.my;
  const ws = addDays(WEEK0, m.weekOffset * 7),
    days = weekItems(ws);
  const joinedItems = S.joined.map(item).filter(Boolean);
  const upcomingJ = joinedItems
    .filter(i => !isPast(i) && !S.completed.includes(i.id))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const completed = joinedItems.filter(i => isPast(i) || S.completed.includes(i.id));
  const savedItems = S.saved.map(item).filter(Boolean);
  const places = placesFor(city()).filter(p => S.savedPlaces.includes(p.id));
  const futureTrips = S.trips.filter(t => parseISO(t.date) >= TODAY);
  let main;
  if (m.view === 'week') {
    main = `<div class="between" style="margin-bottom:12px"><div class="row"><button class="btn btn-ghost btn-sm btn-icon" data-a="week" data-v="-1" aria-label="Previous week">${ic('chevL', 16)}</button><button class="btn btn-ghost btn-sm" data-a="week" data-v="0">This week</button><button class="btn btn-ghost btn-sm btn-icon" data-a="week" data-v="1" aria-label="Next week">${ic('chevR', 16)}</button></div>
      <b>${parseISO(days[0].date).getDate()} ${MON[parseISO(days[0].date).getMonth()]} – ${parseISO(days[6].date).getDate()} ${MON[parseISO(days[6].date).getMonth()]}</b></div>
      <div class="cal">${days
        .map((d, i) => {
          const dt = parseISO(d.date);
          return `<div class="cal-col ${d.date === iso(TODAY) ? 'today' : ''} ${i > 4 ? 'weekend' : ''}"><div class="cal-head"><span class="dn">${DOW[i]}</span><span class="dd">${dt.getDate()}</span></div><div class="cal-body">${d.items.map(evChip).join('')}${dt >= TODAY ? `<button class="day-empty" style="margin-top:auto" data-a="add-personal" data-v="${d.date}">+ Add</button>` : ''}</div></div>`;
        })
        .join('')}</div>`;
  } else {
    const all = [];
    upcomingJ.forEach(i => all.push({ date: i.date, time: i.time, html: listRow(i) }));
    S.personal
      .filter(p => parseISO(p.date) >= TODAY)
      .forEach(p =>
        all.push({
          date: p.date,
          time: p.time,
          html: `<div class="list-item"><span class="time">${p.time}</span><span class="av av-sm" style="background:var(--surface-3);color:var(--text-2)">${ic('user', 15)}</span><div class="grow"><b>${esc(p.title)}</b><div class="xs subtle">Personal plan</div></div><button class="btn btn-sm btn-text btn-icon" data-a="del-personal" data-id="${p.id}" title="Remove">${ic('trash', 15)}</button></div>`,
        }),
      );
    futureTrips.forEach(t =>
      all.push({
        date: t.date,
        time: '00:00',
        html: `<div class="list-item">${cover(t.art)}<div class="grow"><b>Trip: ${esc(t.dest)}</b><div class="xs subtle">${t.durLabel} · €${t.costs.total}${t.group ? ' · ' + esc(t.group) : ''}</div></div><button class="btn btn-sm btn-ghost" data-a="trip" data-id="${t.id}">View</button></div>`,
      }),
    );
    all.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    let last = '';
    main = all.length
      ? all
          .map(x => {
            const h =
              x.date !== last
                ? `${last ? '</div>' : ''}<div class="list-day"><h4>${relDay(x.date)} · ${fmtDate(x.date)}</h4>`
                : '';
            last = x.date;
            return h + x.html;
          })
          .join('') + '</div>'
      : emptyState(
          'calendar',
          'Nothing planned yet',
          'Join an activity or save a trip to fill your planner.',
          `<button class="btn btn-primary btn-sm mt-8" data-a="nav" data-to="discover">Discover activities</button>`,
        );
  }
  let tabBody;
  if (m.tab === 'upcoming')
    tabBody = upcomingJ.length
      ? upcomingJ.map(listRow).join('')
      : emptyState('calendar', 'No upcoming activities', "Find something you'll enjoy in Discover.");
  else if (m.tab === 'saved')
    tabBody = savedItems.length
      ? savedItems
          .map(
            i =>
              `<div class="list-item">${cover(i.art)}<div class="grow" style="min-width:0"><button class="bold ellipsis" style="display:block;text-align:left" data-a="open" data-id="${i.id}">${esc(i.title)}</button><div class="xs subtle">${whenStr(i)} · ${euro(i.cost)}</div></div>${isPast(i) ? '' : joinBtn(i)}<button class="btn btn-sm btn-text btn-icon" data-a="save" data-id="${i.id}" title="Remove from saved">${ic('x', 15)}</button></div>`,
          )
          .join('')
      : emptyState('bookmark', 'No saved activities', 'Tap the bookmark on any activity to save it here.');
  else if (m.tab === 'trips')
    tabBody = S.trips.length
      ? S.trips
          .map(
            t =>
              `<div class="list-item">${cover(t.art)}<div class="grow"><b>${esc(t.dest)} · ${t.durLabel}</b><div class="xs subtle">${fmtDate(t.date, true)} · €${t.costs.total} · ${t.styleLabel}${t.group ? ' · ' + esc(t.group) : ''}</div></div><button class="btn btn-sm btn-ghost" data-a="trip" data-id="${t.id}">View</button><button class="btn btn-sm btn-text btn-icon" data-a="del-trip" data-id="${t.id}" title="Remove">${ic('trash', 15)}</button></div>`,
          )
          .join('')
      : emptyState(
          'plane',
          'No trips planned',
          'Build a personalised itinerary in the Travel Planner.',
          `<button class="btn btn-primary btn-sm mt-8" data-a="nav" data-to="planner">Plan a trip</button>`,
        );
  else if (m.tab === 'places')
    tabBody = places.length
      ? places
          .map(
            p =>
              `<div class="list-item">${cover(p.art)}<div class="grow"><button class="bold" data-a="place" data-id="${p.id}">${esc(p.name)}</button><div class="xs subtle">${p.cat} · ${p.dur} · ${p.cost ? '~€' + p.cost : 'Free'}</div></div><button class="btn btn-sm btn-text btn-icon" data-a="save-place" data-id="${p.id}" title="Remove">${ic('x', 15)}</button></div>`,
          )
          .join('')
      : emptyState('pin', 'No saved places', 'Save places from Discover → Places.');
  else
    tabBody = completed.length
      ? completed
          .map(
            i =>
              `<div class="list-item">${cover(i.art)}<div class="grow"><b>${esc(i.title)}</b><div class="xs subtle">${fmtDate(i.date)} · ${esc(i.loc)}</div></div><span class="tag tag-green">${ic('check', 12)} Completed</span></div>`,
          )
          .join('')
      : emptyState('check', 'Nothing completed yet', 'Your memories will collect here.');
  const gDone = S.goals.filter(g => g.done).length;
  return `
  <div class="page-head"><div><div class="eyebrow">${ic('calendar', 14)} My Erasmus</div><h1>Your Erasmus, all in one place.</h1><p>Joined activities, saved plans, trips and goals — organised by day.</p></div>
    <div class="row-wrap"><div class="seg">${[
      ['week', 'Week', 'grid'],
      ['list', 'List', 'list'],
    ]
      .map(
        v =>
          `<button class="${m.view === v[0] ? 'active' : ''}" data-a="my-view" data-v="${v[0]}">${ic(v[2], 15)} ${v[1]}</button>`,
      )
      .join(
        '',
      )}</div><button class="btn btn-primary" data-a="add-personal">${ic('plus', 16)} Add plan</button></div></div>
  <div class="kpis" style="margin-bottom:22px">
    ${[
      ['Upcoming', upcomingJ.length, 'calendar', 'blue'],
      ['Saved', savedItems.length + places.length, 'bookmark', 'lav'],
      ['Trips planned', S.trips.length, 'plane', 'teal'],
      ['Completed', completed.length, 'check', 'green'],
    ]
      .map(
        ([l, v, icn, c]) =>
          `<div class="card kpi"><div class="between"><span>${l}</span><span class="tag tag-${c}" style="width:30px;height:30px;padding:0;justify-content:center">${ic(icn, 15)}</span></div><b class="mt-8">${v}</b></div>`,
      )
      .join('')}
  </div>
  ${main}
  <div class="layout mt-24"><div>
    <div class="seg" style="margin-bottom:14px">${[
      ['upcoming', 'Upcoming'],
      ['saved', 'Saved'],
      ['trips', 'Trips'],
      ['places', 'Places'],
      ['completed', 'Completed'],
    ]
      .map(
        t =>
          `<button class="${m.tab === t[0] ? 'active' : ''}" data-a="my-tab" data-v="${t[0]}">${t[1]}</button>`,
      )
      .join('')}</div>
    ${tabBody}
  </div><aside>
    <div class="card pad"><div class="card-head"><h3>${ic('target', 16)} Well-being goals</h3><div class="ring" style="--p:${S.goals.length ? Math.round((gDone / S.goals.length) * 100) : 0};width:48px;height:48px" data-label="${gDone}/${S.goals.length}"></div></div>
      ${S.goals
        .slice(0, 5)
        .map(
          g =>
            `<div class="goal ${g.done ? 'done' : ''}" style="padding:7px 4px"><button class="check" data-a="goal" data-id="${g.id}" aria-label="Toggle goal">${ic('check', 14, '', 3)}</button><span class="gt small">${esc(g.text)}</span></div>`,
        )
        .join('')}
      <button class="link-btn mt-8" data-a="nav" data-to="wellbeing">Open well-being ${ic('chevR', 13)}</button></div>
    <div class="card pad"><div class="card-head"><h3>${ic('ticket', 16)} Upcoming events</h3></div>
      ${upcoming(allItems().filter(i => i.kind === 'event'))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4)
        .map(
          e =>
            `<div class="mini-person"><div class="cover" style="width:40px;height:40px;border-radius:10px;flex:none">${art(e.art)}</div><div class="grow" style="min-width:0"><button class="bold small ellipsis" style="display:block;text-align:left" data-a="open" data-id="${e.id}">${esc(e.title)}</button><span class="xs subtle">${relDay(e.date)}, ${e.time}</span></div>${isJoined(e.id) ? `<span class="tag tag-green">Going</span>` : ''}</div>`,
        )
        .join('')}
    </div>
  </aside></div>`;
}

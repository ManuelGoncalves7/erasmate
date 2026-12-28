/* Dashboard page: what is coming, one trip idea and what is on in the city. Details live on the other pages. */
import { cover } from '../components/art.js';
import { joinBtn, placePrice, priceLabel } from '../components/cards.js';
import { moodPicker } from '../components/mood.js';
import { CITIES } from '../data/cities.js';
import { STU } from '../data/students.js';
import { monthlyBudget, spending } from '../services/budget.js';
import { weekItems } from '../services/calendar.js';
import { placesFor } from '../services/city.js';
import { allItems, isJoined, isPast, whenStr } from '../services/items.js';
import { placesRanked, recommended } from '../services/recommendations.js';
import { bestTrips, tripTitle } from '../services/travel.js';
import { weatherIn } from '../services/weather.js';
import { S } from '../state/store.js';
import { ui } from '../state/ui.js';
import { DOW, dowIdx, parseISO, relDay, TODAY } from '../utils/dates.js';
import { $, esc } from '../utils/dom.js';

const MAX_PLANS = 5;
const MAX_SUGGESTIONS = 4;
const MAX_EVENTS = 3;
const MAX_PLACES = 4;
const MAX_HIGHLIGHTS = 3;

const title = (text, link = '', attrs = '') =>
  `<div class="section-title"><h2>${text}</h2>${link ? `<button type="button" class="link-btn" ${attrs}>${link}</button>` : ''}</div>`;

function planRow({ date, type, id, title, time }) {
  const action = { item: 'open', trip: 'trip', personal: 'personal' }[type];
  return `<li><button type="button" class="plan-row" data-a="${action}" data-id="${esc(id)}">
    <span class="plan-day">${relDay(date)}</span><b class="ellipsis">${esc(title)}</b><span class="muted">${time}</span></button></li>`;
}

function suggestionRow(it) {
  return `<li class="suggestion">${cover(it.art)}
    <div class="grow"><button type="button" class="bold ellipsis" data-a="open" data-id="${it.id}">${esc(it.title)}</button>
      <span class="small muted">${whenStr(it)}, ${priceLabel(it).toLowerCase()}</span></div>${joinBtn(it)}</li>`;
}

function eventRow(it) {
  return `<li><button type="button" class="event-row" data-a="open" data-id="${it.id}"><b>${esc(it.title)}</b><span class="small muted">${whenStr(it)}</span></button></li>`;
}

function placeTile(p) {
  return `<li><button type="button" class="place-tile" data-a="place" data-id="${p.id}"><b>${esc(p.name)}</b><span class="small muted">${esc(p.desc)}</span><span class="small">${placePrice(p)}, ${p.dur.toLowerCase()}</span></button></li>`;
}

/* What the student would do, how far it is and who else wants to go. */
function tripIdea(trip, city) {
  const highlights = trip.itinerary
    .flatMap(d => d.items)
    .filter(i => i.kind === 'act')
    .slice(0, MAX_HIGHLIGHTS);
  const names = trip.wanting.slice(0, 2).map(id => STU[id].name);
  const others = trip.wanting.length - names.length;
  const people = names.join(others ? ', ' : ' and ') + (others ? ` and ${others} more` : '');
  return `<section class="trip-idea" aria-labelledby="tripTitle">
    <div class="trip-idea-text">
      <h2 id="tripTitle">${esc(tripTitle(trip))}</h2>
      <p class="muted">About €${trip.costs.total} in total. ${trip.time.replace('about', 'Around')} from ${esc(city)}.</p>
      <ul>${highlights.map(i => `<li>${esc(i.t)}</li>`).join('')}</ul>
      ${names.length ? `<p class="small muted">${people} ${trip.wanting.length > 1 ? 'want' : 'wants'} to go too.</p>` : ''}
      <div class="row-wrap"><button type="button" class="btn btn-primary" data-a="explore-trip" data-id="${esc(trip.key)}">See the full plan</button><button type="button" class="btn btn-ghost" data-a="hero-next">Another idea</button></div>
    </div>
    ${cover(trip.art)}
  </section>`;
}

function budgetSection() {
  const total = monthlyBudget(),
    { acts, trips, total: spent } = spending(),
    left = total - spent,
    share = Math.min(100, (spent / total) * 100);
  return `<section>
    ${title('Budget this month', 'Plan a trip', 'data-a="nav" data-to="planner"')}
    <p class="budget-left"><b>€${Math.abs(left)}</b> ${left < 0 ? 'over' : 'left'} of €${total}</p>
    <div class="progress" role="img" aria-label="€${spent} of €${total} planned"><span style="width:${share}%;background:var(--${left < 0 ? 'rose' : 'green'})"></span></div>
    <dl class="budget-lines"><div><dt>Activities you joined</dt><dd>€${acts}</dd></div><div><dt>Trips you saved</dt><dd>€${trips}</dd></div></dl>
  </section>`;
}

export function dashboardPage() {
  const p = S.profile,
    hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const trips = bestTrips();
  const plans = weekItems(TODAY).flatMap(d => d.items.map(i => ({ ...i, date: d.date })));
  const suggestions = recommended('activity', S.joined.length + MAX_SUGGESTIONS)
    .filter(i => !isJoined(i.id))
    .slice(0, MAX_SUGGESTIONS);
  const events = allItems()
    .filter(i => i.real && !isPast(i))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, MAX_EVENTS);
  const places = CITIES[p.city] ? placesRanked(placesFor(p.city)).slice(0, MAX_PLACES) : [];
  return `
  <header class="hello">
    <div><h1>${greeting}, ${esc(p.name)}</h1><p id="weatherNow" role="status"></p></div>
    <ol class="forecast" id="forecast" aria-label="Weather for the next days"></ol>
  </header>

  ${tripIdea(trips[ui.heroIdx % trips.length], p.city)}

  <div class="dash">
    <div class="dash-col">
      <section>
        ${title('Next 7 days', 'Open calendar', 'data-a="nav" data-to="myerasmus"')}
        ${
          plans.length
            ? `<ul class="plain-list">${plans.slice(0, MAX_PLANS).map(planRow).join('')}</ul>`
            : `<p class="muted">Nothing planned yet. Join something below or add your own plan in the calendar.</p>`
        }
      </section>
      <section>
        ${title('You could join', 'See all', 'data-a="nav" data-to="discover"')}
        <ul class="plain-list">${suggestions.map(suggestionRow).join('')}</ul>
      </section>
    </div>
    <div class="dash-col">
      <section>
        ${title('How are you today?', 'Well-being', 'data-a="nav" data-to="wellbeing"')}
        ${p.checkins ? moodPicker() : `<p class="muted">Daily check-ins are off. You can turn them on in Settings.</p>`}
      </section>
      ${budgetSection()}
      ${events.length ? `<section>${title(`Coming up in ${esc(p.city)}`)}<ul class="plain-list">${events.map(eventRow).join('')}</ul></section>` : ''}
    </div>
  </div>
  ${places.length ? `<section class="dash-places">${title(`Places in and around ${esc(p.city)}`)}<ul class="place-tiles">${places.map(placeTile).join('')}</ul></section>` : ''}`;
}

/* The weather arrives after the page is drawn, so the page never waits for the network. */
export async function dashboardAfter() {
  const city = S.profile.city;
  const w = await weatherIn(city);
  if (!w || !$('#forecast') || S.profile.city !== city) return;
  $('#weatherNow').textContent = `${w.now.temp}°C and ${w.now.text} in ${city} right now.`;
  $('#forecast').innerHTML = w.days
    .map(
      (d, i) =>
        `<li><b>${i ? DOW[dowIdx(parseISO(d.date))] : 'Today'}</b><span>${d.max}° <span class="muted">${d.min}°</span></span><span class="small muted">${d.text}</span></li>`,
    )
    .join('');
}

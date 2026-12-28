/* Host city picker with a search box, used in the onboarding and in the "change city" dialog. */
import { cover } from './art.js';
import { ic } from './icons.js';
import { CITIES } from '../data/cities.js';
import { $, $$ } from '../utils/dom.js';

const normalise = text => text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();

/* action is the data-a handler for each city. extra is an optional last card. */
export function cityPicker(selected, action, extra = '') {
  const cards = Object.keys(CITIES)
    .sort((a, b) => a.localeCompare(b))
    .map(name => {
      const { country, art } = CITIES[name],
        on = name === selected;
      return `<button type="button" class="opt city ${on ? 'active' : ''}" role="radio" data-a="${action}" data-v="${name}" data-city="${normalise(name + ' ' + country)}" aria-checked="${on}">${cover(art)}<span class="tick">${ic('check', 13, '', 3)}</span><span class="ob"><span class="opt-title">${name}</span><span class="opt-desc">${country}</span></span></button>`;
    });
  return `<div class="search city-search">${ic('search', 17)}<input type="search" data-in="city-q" placeholder="Search city or country" aria-label="Search city or country" autocomplete="off"></div>
    <fieldset class="choice-group"><legend class="sr-only">Choose your host city</legend><div class="opt-grid city-grid" role="radiogroup" aria-label="Host cities">${cards.join('')}${extra}</div></fieldset>
    <p class="muted mt-16" id="cityNone" role="status" hidden>No city found. ${extra ? 'Choose Another city' : 'Type it below'} to add yours.</p>`;
}

/* Hides the cities that do not match, without drawing the page again. */
export function filterCities(query) {
  const q = normalise(query);
  const cards = $$('[data-city]');
  cards.forEach(c => (c.hidden = !c.dataset.city.includes(q)));
  $('#cityNone').hidden = cards.some(c => !c.hidden);
}

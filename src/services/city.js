/* Information about the current host city. */
import { CITIES } from '../data/cities.js';
import { PLACES } from '../data/places.js';
import { S } from '../state/store.js';

export function cityInfo(name) {
  return (
    CITIES[name] || {
      country: S.profile.country || '',
      cc: (S.profile.country || 'EU').slice(0, 2).toUpperCase(),
      host: 'Host university',
      art: 'city',
      day: { title: 'Nature day trip outside ' + name, loc: 'Near ' + name, art: 'hike' },
    }
  );
}

export function placesFor(city) {
  if (PLACES[city]) return PLACES[city];
  return [
    {
      id: 'px1',
      name: city + ' Old Town',
      cat: 'Neighbourhood',
      art: '',
      cost: 0,
      dur: '2 h',
      dist: 'City centre',
      desc: 'Start your Erasmus with a slow walk through the historic centre.',
    },
    {
      id: 'px2',
      name: city + ' City Park',
      cat: 'Park',
      art: 'park',
      cost: 0,
      dur: '1 to 2 h',
      dist: '10 min walk',
      desc: 'Green space for runs, picnics and meeting other students.',
    },
    {
      id: 'px3',
      name: 'National Museum',
      cat: 'Museum',
      art: 'museum',
      cost: 6,
      dur: '2 h',
      dist: '15 min walk',
      desc: 'Local history and art, often free on the first Sunday.',
    },
    {
      id: 'px4',
      name: 'Riverside Promenade',
      cat: 'Neighbourhood',
      art: '',
      cost: 0,
      dur: '1 h',
      dist: '10 min walk',
      desc: 'Best sunset spot in town.',
    },
  ];
}

export const city = () => S.profile.city;

export const ci = () => cityInfo(S.profile.city);

export const fill = s =>
  String(s)
    .replace(/\{city\}/g, S.profile.city)
    .replace(/\{country\}/g, S.profile.country || ci().country);

/* The name of a host city as we write it, for example "vienna" gives "Vienna". */
export function knownCity(typed) {
  const name = typed.trim().toLowerCase();
  return Object.keys(CITIES).find(c => c.toLowerCase() === name);
}

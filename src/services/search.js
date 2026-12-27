/* Global search across activities, places, people, groups and trips. */
import { transportBetween } from './transport.js';
import { GROUPS } from '../data/community.js';
import { DESTS } from '../data/destinations.js';
import { INT } from '../data/interests.js';
import { STUDENTS } from '../data/students.js';
import { placesFor, city, fill } from './city.js';
import { allItems, whenStr } from './items.js';
import { euro } from '../utils/helpers.js';

export function searchAll(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const hit = (...f) =>
    f.some(x =>
      String(x || '')
        .toLowerCase()
        .includes(q),
    );
  const res = [];
  allItems()
    .filter(i => hit(i.title, i.cat, i.loc, i.desc, ...i.tags))
    .slice(0, 6)
    .forEach(i =>
      res.push({
        g: i.kind === 'event' ? 'Events' : 'Activities',
        t: i.title,
        s: whenStr(i) + ' · ' + (i.cost === null ? 'See website' : euro(i.cost)),
        art: i.art,
        a: 'open',
        id: i.id,
      }),
    );
  placesFor(city())
    .filter(p => hit(p.name, p.cat, p.desc))
    .slice(0, 4)
    .forEach(p =>
      res.push({ g: 'Places', t: p.name, s: p.cat + ' · ' + p.dur, art: p.art, a: 'place', id: p.id }),
    );
  STUDENTS.filter(s => hit(s.name, s.last, s.country, s.uni, ...s.interests.map(i => INT[i].label)))
    .slice(0, 4)
    .forEach(s =>
      res.push({
        g: 'People',
        t: s.name + ' ' + s.last,
        s: s.country + ' · ' + s.uni,
        person: s,
        a: 'person',
        id: s.id,
      }),
    );
  GROUPS.filter(g => hit(fill(g.name), g.desc))
    .slice(0, 3)
    .forEach(g =>
      res.push({ g: 'Groups', t: fill(g.name), s: g.members + ' members', art: g.art, a: 'group', id: g.id }),
    );
  Object.keys(DESTS)
    .filter(d => hit(d, DESTS[d].country))
    .slice(0, 3)
    .forEach(d =>
      res.push({
        g: 'Trip ideas',
        t: d,
        s: 'Plan a trip · ' + transportBetween(city(), d).time,
        art: DESTS[d].art,
        a: 'plan-dest',
        id: d,
      }),
    );
  return res;
}

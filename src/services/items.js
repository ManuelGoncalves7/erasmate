/* Activities and events for the current city, and questions about them. */
import { BASE_ITEMS } from '../data/activities.js';
import { EVENTS } from '../data/events.js';
import { STU, STUDENTS } from '../data/students.js';
import { ci, fill } from './city.js';
import { S } from '../state/store.js';
import { iso, addDays, WEEK0, parseISO, TODAY, relDay, fmtDate } from '../utils/dates.js';

export let _itemsCache = null,
  _itemsKey = '';

/* Example activities repeat every week, so the app has plans on any day it is opened.
   d counts days from Monday of this week; a negative one stays in the past. */
function nextTime(d) {
  const day = addDays(WEEK0, d);
  return d >= 0 && day < TODAY ? addDays(day, 7) : day;
}

export function allItems() {
  const key = S.profile.city + '|' + S.custom.length;
  if (_itemsCache && _itemsKey === key) return _itemsCache;
  const c = ci();
  const base = BASE_ITEMS.map(b => {
    let title = b.title === '@day' ? c.day.title : b.title;
    let loc = S.profile.city === 'Ljubljana' ? b.loc : b.alt;
    if (loc === '@dayloc') loc = c.day.loc;
    return {
      ...b,
      title: fill(title),
      loc: fill(loc),
      org: fill(b.org),
      art: { '@dayart': c.day.art, '@cityart': c.art }[b.art] ?? b.art,
      date: iso(nextTime(b.d)),
    };
  });
  _itemsCache = base
    .concat(EVENTS.filter(e => e.city === S.profile.city))
    .concat(S.custom.map(x => ({ ...x })));
  _itemsKey = key;
  return _itemsCache;
}

export function invalidateItems() {
  _itemsCache = null;
}

export const item = id => allItems().find(i => i.id === id);

export function isPast(it) {
  const d = parseISO(it.end || it.date);
  if (d < TODAY) return true;
  if (+d === +TODAY && it.time !== 'All day') {
    const [h, m] = it.time.split(':').map(Number);
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes() > h * 60 + m + 90;
  }
  return false;
}

export const isJoined = id => S.joined.includes(id);

export const isSaved = id => S.saved.includes(id);

export function going(it) {
  return it.going + (isJoined(it.id) && !it.mine ? 1 : 0);
}

export function whenStr(it) {
  if (it.end && it.end !== it.date) return `${relDay(it.date)} to ${fmtDate(it.end)}`;
  return it.time === 'All day' ? relDay(it.date) : relDay(it.date) + ', ' + it.time;
}

export function orgName(org) {
  if (org === 'me') return 'You';
  return STU[org] ? STU[org].name : org;
}

export function participantsFor(it, n = 5) {
  const pool = STUDENTS.filter(s => s.interests.some(t => it.tags.includes(t)) || s.id === it.org);
  const list = (pool.length ? pool : STUDENTS).slice(0, Math.min(n, Math.max(1, it.going)));
  return list;
}

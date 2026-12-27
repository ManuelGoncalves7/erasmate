/* Weekly calendar and .ics export. */
import { item } from './items.js';
import { S } from '../state/store.js';
import { iso, addDays, parseISO } from '../utils/dates.js';
import { uid } from '../utils/helpers.js';

export function weekItems(weekStart) {
  const days = Array.from({ length: 7 }, (_, i) => ({ date: iso(addDays(weekStart, i)), items: [] }));
  const idx = d => days.findIndex(x => x.date === d);
  S.joined
    .map(item)
    .filter(Boolean)
    .forEach(i => {
      const k = idx(i.date);
      if (k >= 0) days[k].items.push({ type: 'item', id: i.id, title: i.title, time: i.time, cat: i.cat });
    });
  S.personal.forEach(p => {
    const k = idx(p.date);
    if (k >= 0)
      days[k].items.push({ type: 'personal', id: p.id, title: p.title, time: p.time, cat: 'Personal' });
  });
  S.trips.forEach(t => {
    for (let n = 0; n < t.days; n++) {
      const k = idx(iso(addDays(parseISO(t.date), n)));
      if (k >= 0)
        days[k].items.push({
          type: 'trip',
          id: t.id,
          title: (n === 0 ? 'Trip: ' : '') + t.dest,
          time: n === 0 ? t.itinerary[0].items[0].time : 'All day',
          cat: 'Trip',
        });
    }
  });
  days.forEach(d => d.items.sort((a, b) => a.time.localeCompare(b.time)));
  return days;
}

export function icsFor(title, date, time, hours, loc, desc) {
  const [y, m, d] = date.split('-'),
    [hh, mm] = (time === 'All day' ? '09:00' : time).split(':');
  const start = `${y}${m}${d}T${hh}${mm}00`;
  const e = new Date(+y, +m - 1, +d, +hh + hours, +mm);
  const end = `${e.getFullYear()}${String(e.getMonth() + 1).padStart(2, '0')}${String(e.getDate()).padStart(2, '0')}T${String(e.getHours()).padStart(2, '0')}${String(e.getMinutes()).padStart(2, '0')}00`;
  const clean = s =>
    String(s || '')
      .replace(/[,;\\]/g, ' ')
      .replace(/\n/g, ' ');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ERASMATE//Prototype//EN',
    'BEGIN:VEVENT',
    `UID:${uid('ev')}@erasmate`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${clean(title)}`,
    `LOCATION:${clean(loc)}`,
    `DESCRIPTION:${clean(desc)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

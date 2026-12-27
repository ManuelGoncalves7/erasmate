/* Travel time and price between the host city and a destination. */
import { COORDS } from '../data/coordinates.js';
import { DESTS } from '../data/destinations.js';

const EARTH_RADIUS_KM = 6371;
const MAX_ROAD_KM = 700; // above this distance the trip is by plane
const UNKNOWN = { km: null, hours: null, price: 45, time: 'Travel time varies' };

/* Straight-line distance in km (haversine formula), or null if a place is unknown. */
export function distanceKm(from, to) {
  const a = COORDS[from],
    b = COORDS[to];
  if (!a || !b) return null;
  const rad = d => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]),
    dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function hoursLabel(hours) {
  const h = Math.floor(hours),
    m = Math.round((hours - h) * 60);
  return `${h} h${m ? ' ' + m : ''}`;
}

/* One-way travel time and return price in euros.
   Trips from Ljubljana use the researched values in DESTS. Other cities use an estimate based on distance. */
export function transportBetween(from, to) {
  const km = distanceKm(from, to);
  if (km === null) return UNKNOWN;
  const known = DESTS[to];
  if (from === 'Ljubljana' && known)
    return { km, hours: known.hours, price: known.transport, time: known.time };
  const plane = km > MAX_ROAD_KM;
  const exact = plane ? 3.5 + km / 750 : 0.4 + km / 75; // flights include airport time
  const hours = Math.max(0.5, Math.round(exact * 2) / 2);
  const price = Math.round(plane ? 40 + km * 0.04 : 10 + km * 0.07);
  return { km, hours, price, time: `about ${hoursLabel(hours)} by ${plane ? 'plane' : 'bus or train'}` };
}

/* Destinations closer to the host city than the given one, nearest first. */
export function closerDestinations(from, to) {
  const limit = distanceKm(from, to) ?? Infinity;
  return Object.keys(DESTS)
    .filter(d => d !== from && d !== to)
    .map(d => [d, distanceKm(from, d)])
    .filter(([, km]) => km !== null && km < limit)
    .sort((a, b) => a[1] - b[1])
    .map(([d]) => d);
}

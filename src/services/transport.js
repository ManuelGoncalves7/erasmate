/* Travel time and price between the host city and a destination. */
import { COORDS } from '../data/coordinates.js';
import { DESTS } from '../data/destinations.js';
import { ROADS } from '../data/roads.js';

const EARTH_RADIUS_KM = 6371;
const MAX_ROAD_KM = 900; // above this road distance the trip is by plane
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

/* Real road distance and driving time from the host cities. For other cities, an estimate from the straight line. */
function roadBetween(from, to) {
  if (ROADS[from]?.[to]) return ROADS[from][to];
  const km = distanceKm(from, to);
  return km === null ? null : [km * 1.3, (km * 1.3) / 85];
}

function hoursLabel(hours) {
  const h = Math.floor(hours),
    m = Math.round((hours - h) * 60);
  return [h ? h + ' h' : '', m ? (h ? m : m + ' min') : ''].filter(Boolean).join(' ');
}

/* Estimated one-way travel time and return price in euros. */
export function transportBetween(from, to) {
  const road = roadBetween(from, to);
  if (!road) return UNKNOWN;
  const [km, driving] = road;
  const plane = km > MAX_ROAD_KM;
  const direct = distanceKm(from, to);
  const exact = plane ? 3.5 + direct / 750 : driving * 1.15; // flights include airport time, buses make stops
  const hours = Math.max(0.5, Math.round(exact * 2) / 2);
  const price = Math.round(plane ? 40 + direct * 0.04 : 8 + km * 0.08);
  return { km, hours, price, time: `about ${hoursLabel(hours)} by ${plane ? 'plane' : 'bus or train'}` };
}

/* All destinations except the host city, nearest first. Unknown distances go last. */
export function destinationsFrom(from) {
  const km = d => distanceKm(from, d) ?? Infinity;
  return Object.keys(DESTS)
    .filter(d => d !== from)
    .sort((a, b) => km(a) - km(b) || a.localeCompare(b));
}

/* Destinations closer to the host city than the given one, nearest first. */
export function closerDestinations(from, to) {
  const limit = distanceKm(from, to) ?? Infinity;
  return destinationsFrom(from).filter(d => d !== to && (distanceKm(from, d) ?? Infinity) < limit);
}

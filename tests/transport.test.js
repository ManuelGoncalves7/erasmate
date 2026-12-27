import { describe, expect, it } from 'vitest';
import { COORDS } from '../src/data/coordinates.js';
import { CITIES } from '../src/data/cities.js';
import { DESTS } from '../src/data/destinations.js';
import { ROADS } from '../src/data/roads.js';
import {
  closerDestinations,
  destinationsFrom,
  distanceKm,
  transportBetween,
} from '../src/services/transport.js';

describe('transport', () => {
  it('has coordinates for every host city and destination', () => {
    for (const place of [...Object.keys(CITIES), ...Object.keys(DESTS)]) expect(COORDS).toHaveProperty(place);
  });

  it('measures distances', () => {
    expect(distanceKm('Vienna', 'Vienna')).toBe(0);
    expect(distanceKm('Vienna', 'Budapest')).toBeGreaterThan(205);
    expect(distanceKm('Vienna', 'Budapest')).toBeLessThan(225);
    expect(distanceKm('Vienna', 'Atlantis')).toBeNull();
  });

  it('has real road data from every host city to every destination', () => {
    for (const city of Object.keys(CITIES))
      for (const dest of Object.keys(DESTS).filter(d => d !== city))
        expect(ROADS[city]?.[dest], `${city} to ${dest}`).toHaveLength(2);
  });

  it('goes by road when the distance allows it', () => {
    expect(transportBetween('Ljubljana', 'Vienna')).toMatchObject({ hours: 5, price: 38 });
  });

  it('depends on the host city', () => {
    const fromPrague = transportBetween('Prague', 'Vienna');
    const fromLisbon = transportBetween('Lisbon', 'Vienna');
    expect(fromPrague.time).toContain('bus or train');
    expect(fromLisbon.time).toContain('plane');
    expect(fromLisbon.price).toBeGreaterThan(fromPrague.price);
  });

  it('does not invent a time for unknown places', () => {
    expect(transportBetween('Braga', 'Vienna')).toMatchObject({ hours: null, time: 'Travel time varies' });
  });

  it('suggests only closer destinations, nearest first', () => {
    expect(closerDestinations('Ljubljana', 'Vienna').slice(0, 2)).toEqual(['Lake Bled', 'Trieste']);
    expect(closerDestinations('Ljubljana', 'Lake Bled')).toEqual([]);
  });

  it('lists every destination except the host city, nearest first', () => {
    const list = destinationsFrom('Vienna');
    expect(list).toHaveLength(Object.keys(DESTS).length - 1);
    expect(list[0]).toBe('Bratislava');
  });
});

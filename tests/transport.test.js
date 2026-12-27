import { describe, expect, it } from 'vitest';
import { COORDS } from '../src/data/coordinates.js';
import { CITIES } from '../src/data/cities.js';
import { DESTS } from '../src/data/destinations.js';
import { closerDestinations, distanceKm, transportBetween } from '../src/services/transport.js';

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

  it('uses the researched values from Ljubljana', () => {
    expect(transportBetween('Ljubljana', 'Vienna')).toMatchObject({
      price: 38,
      hours: 4,
      time: '4 h by train',
    });
  });

  it('depends on the host city', () => {
    const fromPrague = transportBetween('Prague', 'Vienna');
    const fromLisbon = transportBetween('Lisbon', 'Vienna');
    expect(fromPrague.time).toContain('bus or train');
    expect(fromLisbon.time).toContain('plane');
    expect(fromLisbon.price).toBeGreaterThan(fromPrague.price);
  });

  it('estimates values close to the researched ones', () => {
    for (const [name, dest] of Object.entries(DESTS)) {
      const estimated = 10 + distanceKm('Ljubljana', name) * 0.07;
      expect(Math.abs(estimated - dest.transport)).toBeLessThanOrEqual(12);
    }
  });

  it('does not invent a time for unknown places', () => {
    expect(transportBetween('Porto', 'Vienna')).toMatchObject({ hours: null, time: 'Travel time varies' });
  });

  it('suggests only closer destinations, nearest first', () => {
    expect(closerDestinations('Ljubljana', 'Vienna').slice(0, 2)).toEqual(['Lake Bled', 'Trieste']);
    expect(closerDestinations('Ljubljana', 'Lake Bled')).toEqual([]);
  });
});

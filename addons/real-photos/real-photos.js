/*
 * ERASMATE add-on: real photos
 * ----------------------------
 * Shows real photos instead of the drawn illustrations on every card,
 * cover and hero image. It does NOT change the app's own code: it wraps the
 * app's global art(kind) function from the outside and adds a photo on top of
 * each drawing. If a photo is missing or fails to load, the drawing shows.
 *
 * Connected by ONE line at the end of index.html (after the app's script):
 *   <script src="addons/real-photos/real-photos.js"></script>
 * Remove that line and the app goes back to the illustrations.
 *
 * Photos live in ./images/<kind>.jpg (collected from Unsplash).
 */
(function () {
  'use strict';

  if (typeof window.art !== 'function') {
    console.warn('[real-photos] art() not found - load this script after the app script.');
    return;
  }

  // images/ folder next to this script; works when opened as a file and on GitHub Pages
  const BASE = document.currentScript.src.replace(/[^/]*$/, '') + 'images/';

  // Picture kinds that have a photo (file name = kind)
  const PHOTOS = new Set([
    'mountain', 'lake', 'hike', 'city', 'castle', 'river', 'sea', 'night', 'party',
    'food', 'market', 'football', 'padel', 'cave', 'park', 'museum', 'music',
    'concert', 'spa', 'coffee', 'games', 'social', 'yoga', 'gym', 'language', 'festive',
    'city-prague', 'city-budapest', 'city-warsaw', 'city-barcelona', 'city-lisbon',
    'city-vienna', 'city-venice', 'city-zagreb', 'city-trieste',
  ]);
  // Kinds the app draws the same way, mapped to a shared photo
  const ALIAS = { culture: 'museum', people: 'social', sport: 'gym', calm: 'yoga' };

  // Give each destination city its own photo (the app reuses generic pictures,
  // e.g. Barcelona and Lisbon both use 'sea'). Ljubljana keeps 'castle'.
  // Only CITIES[...].art is changed; it is used for the city cover pictures.
  if (typeof CITIES === 'object') {
    for (const name of ['Prague', 'Budapest', 'Warsaw', 'Barcelona', 'Lisbon']) {
      if (CITIES[name]) CITIES[name].art = 'city-' + name.toLowerCase();
    }
  }
  // Same for the travel planner's trip destinations ('Lake Bled' keeps 'lake')
  if (typeof DESTS === 'object') {
    for (const name of ['Budapest', 'Prague', 'Vienna', 'Venice', 'Zagreb', 'Trieste']) {
      if (DESTS[name]) DESTS[name].art = 'city-' + name.toLowerCase();
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    .cover > .rp-photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
    .cover:has(> .rp-photo) > .emoji { display: none; }
    /* photos are busier than the drawings: darken behind hero text a bit more */
    .hero:has(.rp-photo)::after { background: linear-gradient(90deg, rgba(14,24,48,.92) 0%, rgba(14,24,48,.78) 45%, rgba(14,24,48,.25) 85%); }
  `;
  document.head.appendChild(style);

  const originalArt = window.art;
  window.art = function (kind, extra = '') {
    const name = ALIAS[kind] || kind;
    if (!PHOTOS.has(name)) return originalArt(kind, extra);
    return originalArt(kind) +
      `<img class="rp-photo" src="${BASE}${name}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()">` +
      extra;
  };

  // The app has already drawn the first screen, so draw it again with photos
  try {
    renderShell();
    render();
    if (typeof ob !== 'undefined' && ob) renderOnb();
  } catch (e) {
    console.warn('[real-photos] could not re-render:', e);
  }
})();

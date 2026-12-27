/* Small general-purpose helpers. */

export const uid = (p = 'id') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export const pick = arr => arr[Math.floor(Math.random() * arr.length)];

export const euro = n => (n === 0 ? 'Free' : '€' + (Number.isInteger(n) ? n : Number(n).toFixed(2)));

export const clone = o => JSON.parse(JSON.stringify(o));

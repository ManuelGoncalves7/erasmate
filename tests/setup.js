import { vi } from 'vitest';

// Fixed date, so results do not depend on the day the tests run: Tuesday 6 October 2026, 10:00
vi.useFakeTimers({ now: new Date(2026, 9, 6, 10, 0, 0), toFake: ['Date'] });

// Tests never use the network
vi.stubGlobal('fetch', () => Promise.reject(new Error('no network in tests')));

// jsdom does not have CSS.escape
globalThis.CSS ??= {};
CSS.escape ??= text => text.replace(/[^\w-]/g, c => `\\${c}`);

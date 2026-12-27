import { vi } from 'vitest';

// Fixed date, so results do not depend on the day the tests run: Tuesday 6 October 2026, 10:00
vi.useFakeTimers({ now: new Date(2026, 9, 6, 10, 0, 0), toFake: ['Date'] });

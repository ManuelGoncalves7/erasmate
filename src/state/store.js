/* Application state, saved in the browser with localStorage. */
import { CONVOS } from '../data/community.js';
import { iso, addDays, TODAY, WEEK0 } from '../utils/dates.js';

export const STORE_KEY = 'erasmate.v1';

export function defaultState() {
  const moods = {};
  ['good', 'okay', 'great', 'good', 'low', 'good'].forEach((m, i) => {
    moods[iso(addDays(TODAY, -(i + 1)))] = m;
  });
  const now = Date.now();
  return {
    v: 1,
    onboarded: false,
    profile: {
      name: 'Manuel',
      city: 'Ljubljana',
      country: 'Slovenia',
      homeUni: 'University of Porto',
      study: 'Software Engineering',
      bio: 'Exchange student who loves weekend trips, football and meeting people from everywhere.',
      interests: ['travel', 'football', 'nightlife', 'padel', 'people'],
      budget: '200-350',
      freq: 'twice',
      group: 'medium',
      social: ['sports', 'trips', 'similar'],
      wellbeing: ['people', 'balance', 'discover'],
      checkins: true,
    },
    joined: ['a0', 'a1', 'a2', 'a3', 'a4'],
    saved: ['a5', 'e3', 'a14'],
    savedPlaces: ['p2', 'p4'],
    completed: [],
    personal: [
      { id: 'pe1', title: 'Gym / Personal time', date: iso(WEEK0), time: '08:00' },
      { id: 'pe2', title: 'Gym / Personal time', date: iso(addDays(WEEK0, 7)), time: '08:00' },
    ],
    trips: [],
    tripGroups: [],
    travelGroups: [],
    groups: ['g1', 'g3'],
    connections: { s8: 'connected', s1: 'connected' },
    interestedPosts: [],
    posts: [],
    custom: [],
    hiddenPosts: [],
    convos: CONVOS.map(c => ({
      id: c.id,
      with: c.with,
      unread: c.id === 'c1',
      msgs: c.msgs.map(([f, t, m]) => ({ me: f === 'me', text: t, ts: now + m * 6e4 })),
    })),
    moods,
    moodNotes: {},
    goals: [
      { id: 'w1', text: 'Exercise three times this week', done: false, icon: 'dumbbell' },
      { id: 'w2', text: 'Meet one new person', done: true, icon: 'users' },
      { id: 'w3', text: 'Explore one new place', done: false, icon: 'compass' },
      { id: 'w4', text: 'Take time to relax', done: false, icon: 'leaf' },
      { id: 'w5', text: 'Contact friends or family', done: false, icon: 'phone' },
    ],
    notifs: [
      {
        id: 'n1',
        icon: 'calendar',
        c: 'blue',
        text: '<b>Football Meetup</b> is on Wednesday at 18:00 — 10 students are going.',
        ts: now - 25 * 6e4,
        read: false,
        to: ['open', 'a4'],
      },
      {
        id: 'n2',
        icon: 'racket',
        c: 'teal',
        text: '<b>Sofia</b> invited you to <b>Padel Saturday</b>.',
        ts: now - 70 * 6e4,
        read: false,
        to: ['open', 'a1'],
      },
      {
        id: 'n3',
        icon: 'plane',
        c: 'green',
        text: '<b>4 students</b> are planning a weekend in <b>Budapest</b>.',
        ts: now - 5 * 36e5,
        read: false,
        to: ['nav', 'planner'],
      },
      {
        id: 'n4',
        icon: 'heart',
        c: 'lav',
        text: 'Your private well-being check-in is ready whenever you are.',
        ts: now - 26 * 36e5,
        read: true,
        to: ['nav', 'wellbeing'],
      },
    ],
    settings: { theme: 'system', notifs: true, showProfile: true, emails: false },
  };
}

export let S;

export function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.v === 1) {
        S = Object.assign(defaultState(), d);
        return;
      }
    }
  } catch {
    /* storage unavailable */
  }
  S = defaultState();
}

export function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(S));
  } catch {
    /* ignore */
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {
    /* storage unavailable */
  }
  S = defaultState();
}

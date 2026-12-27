/* Interests a student can choose during onboarding. */

export const INTERESTS = [
  { k: 'travel', label: 'Travelling', icon: 'plane', c: 'blue', d: 'Weekend trips & new cities' },
  {
    k: 'nightlife',
    label: 'Nightlife & parties',
    icon: 'party',
    c: 'rose',
    d: 'Clubs, bars & student parties',
  },
  { k: 'sports', label: 'Sports & fitness', icon: 'dumbbell', c: 'blue', d: 'Gym, running & staying active' },
  { k: 'football', label: 'Football', icon: 'ball', c: 'green', d: 'Casual matches & watching games' },
  { k: 'padel', label: 'Padel', icon: 'racket', c: 'teal', d: 'Doubles with other students' },
  { k: 'music', label: 'Music & concerts', icon: 'music', c: 'lav', d: 'Gigs, festivals & jam sessions' },
  { k: 'food', label: 'Food & restaurants', icon: 'food', c: 'amber', d: 'Local food & shared dinners' },
  { k: 'culture', label: 'Culture & museums', icon: 'landmark', c: 'lav', d: 'History, art & architecture' },
  { k: 'nature', label: 'Nature & outdoors', icon: 'mountain', c: 'green', d: 'Hikes, lakes & fresh air' },
  {
    k: 'people',
    label: 'Meeting new people',
    icon: 'users',
    c: 'green',
    d: 'Making friends from everywhere',
  },
  { k: 'gaming', label: 'Gaming', icon: 'gamepad', c: 'blue', d: 'Game nights & board games' },
  {
    k: 'wellbeing',
    label: 'Relaxation & well-being',
    icon: 'leaf',
    c: 'lav',
    d: 'Slow days, yoga & balance',
  },
];

export const INT = Object.fromEntries(INTERESTS.map(i => [i.k, i]));

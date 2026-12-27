/* Moods for the well-being check-in and the message shown for each one. */

export const MOODS = [
  { k: 'great', label: 'Great', color: '#2FA36E', bg: '#E6F6EE', v: 5 },
  { k: 'good', label: 'Good', color: '#497BFA', bg: '#ECF1FF', v: 4 },
  { k: 'okay', label: 'Okay', color: '#C08A1E', bg: '#FEF3E2', v: 3 },
  { k: 'low', label: 'Low', color: '#8D7BE4', bg: '#F1EEFD', v: 2 },
  { k: 'stressed', label: 'Stressed', color: '#E3687B', bg: '#FDECEF', v: 1.6 },
];

export const MOOD = Object.fromEntries(MOODS.map(m => [m.k, m]));

export const MOOD_MSG = {
  great: ['Good to hear.', 'Enjoy the day.'],
  good: ['Glad to hear it.', 'Keep doing what works for you.'],
  okay: ['Some days are just okay.', 'A short walk or a coffee with someone can help, if you feel like it.'],
  low: [
    'Thank you for being honest.',
    'Many students have days like this abroad. Go slowly today. If it lasts, talking to someone helps.',
  ],
  stressed: [
    'That sounds like a lot.',
    'Choose one small thing and leave the rest for later. If it does not get better, counselling exists for exactly this.',
  ],
};

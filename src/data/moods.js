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
  great: [
    'Love that energy!',
    'Enjoy it — and if you feel like sharing it, there are a few social plans coming up this week.',
  ],
  good: [
    'Glad to hear it.',
    "Keep doing what's working. A small plan with friends can make a good day even better.",
  ],
  okay: [
    'Okay days are completely normal.',
    'A short walk, some daylight or a coffee with someone might lift things a little — no pressure.',
  ],
  low: [
    'Thanks for checking in honestly.',
    'Low days happen to almost everyone abroad. Be gentle with yourself today. A low-pressure group walk or a call home can help — and if it lasts, talking to someone really helps.',
  ],
  stressed: [
    'That sounds like a lot right now.',
    'Try breaking things into smaller steps and taking a real break. If stress keeps building, your university counselling service is there for exactly this.',
  ],
};

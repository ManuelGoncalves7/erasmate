/* Demo groups, posts and conversations. */

export const GROUPS = [
  {
    id: 'g1',
    name: 'Erasmus Travellers',
    art: 'mountain',
    icon: 'plane',
    c: 'blue',
    members: 412,
    interests: ['travel', 'people'],
    desc: 'Weekend trips, shared rides and split hostels across Central Europe.',
  },
  {
    id: 'g2',
    name: 'Football & Sports {city}',
    art: 'football',
    icon: 'ball',
    c: 'green',
    members: 186,
    interests: ['football', 'sports'],
    desc: 'Weekly matches, running club and watch parties for the big games.',
  },
  {
    id: 'g3',
    name: 'Padel Community',
    art: 'padel',
    icon: 'racket',
    c: 'teal',
    members: 74,
    interests: ['padel', 'sports'],
    desc: 'Find partners at your level and split court costs.',
  },
  {
    id: 'g4',
    name: 'International Food Lovers',
    art: 'food',
    icon: 'food',
    c: 'amber',
    members: 231,
    interests: ['food', 'people'],
    desc: 'Shared dinners, cooking nights and the best cheap eats in town.',
  },
  {
    id: 'g5',
    name: 'Erasmus Nightlife',
    art: 'party',
    icon: 'party',
    c: 'rose',
    members: 538,
    interests: ['nightlife', 'music'],
    desc: 'Parties, guest lists and who is going out tonight.',
  },
  {
    id: 'g6',
    name: 'Hiking & Nature {country}',
    art: 'hike',
    icon: 'mountain',
    c: 'green',
    members: 158,
    interests: ['nature', 'travel'],
    desc: 'Lakes, peaks and caves, day hikes for every level.',
  },
  {
    id: 'g7',
    name: 'Language Exchange',
    art: 'language',
    icon: 'globe',
    c: 'lav',
    members: 203,
    interests: ['people', 'culture'],
    desc: 'Practise languages over coffee. Every level welcome.',
  },
];

/* A post with a link takes its date, price and place from that activity. */
export const POSTS = [
  {
    id: 'po1',
    by: 's1',
    title: 'Anyone up for padel on Saturday?',
    text: 'I booked a court and we need one more player. Beginners are fine, I can lend you a racket!',
    interested: 3,
    action: 'interest',
    label: "I'm interested",
    link: 'a1',
    art: 'padel',
    ago: 42,
  },
  {
    id: 'po2',
    by: 's2',
    title: 'Weekend trip to Vienna',
    text: "Train on Saturday morning, hostel near Naschmarkt, back on Sunday night. Who's in? I'll make a group chat.",
    facts: ['Next weekend', 'about €90', 'small group'],
    interested: 5,
    action: 'group',
    label: 'Join the group',
    dest: 'Vienna',
    art: 'city-vienna',
    ago: 130,
  },
  {
    id: 'po3',
    by: 's3',
    title: 'International dinner this Friday',
    text: 'Bring a dish from your country, or just bring yourself. There is always too much food, and some of it is vegetarian.',
    interested: 8,
    action: 'event',
    label: 'Join',
    link: 'a2',
    ago: 260,
  },
  {
    id: 'po4',
    by: 's4',
    title: 'Football every Wednesday',
    text: 'We play 7-a-side, mixed levels, very relaxed. A few more regulars and we can have full teams.',
    interested: 10,
    action: 'connect',
    label: 'Connect',
    link: 'a4',
    ago: 600,
  },
];

export const CONVOS = [
  {
    id: 'c1',
    with: 's1',
    msgs: [
      ['them', 'Hey! Saw you might be into padel 🎾', -200],
      ['me', 'Yes! I played a bit back home', -190],
      ['them', 'Perfect, we have a court on Saturday at 15:00. Want the last spot?', -185],
    ],
  },
  {
    id: 'c2',
    with: 's2',
    msgs: [
      ['them', 'Vienna next weekend, still thinking about it?', -900],
      ['me', "Probably! What's the budget looking like?", -880],
      ['them', 'Around €90 with train + hostel. Super doable.', -870],
    ],
  },
  {
    id: 'c3',
    with: 's3',
    msgs: [
      ['them', 'Are you coming to the dinner on Friday?', -1500],
      ['me', "Wouldn't miss it. What should I bring?", -1490],
      ['them', 'Something from home! Even a dessert is great 😊', -1480],
    ],
  },
  {
    id: 'c4',
    with: 's8',
    msgs: [
      [
        'them',
        'Welcome to the city! Let me know if you need anything: SIM cards, bus card, anything.',
        -4000,
      ],
    ],
  },
];

export const REPLIES = {
  s1: [
    'Amazing, see you there!',
    "Haha yes, let's do it 🙌",
    "I'll add you to the group chat.",
    'Bring water, it gets intense 😄',
  ],
  s2: [
    "Nice! I'll send the train options tonight.",
    "Cool, I'll count you in.",
    'We could also add a day in Bratislava?',
    'Sounds good to me!',
  ],
  s3: [
    "Lovely! Can't wait.",
    'That sounds delicious 😍',
    'Perfect, see you Friday!',
    'Haha, no pressure, just come!',
  ],
  s4: [
    'Grande! See you Wednesday.',
    'We need a goalkeeper, just saying 😅',
    'Perfect, 18:00 sharp.',
    'Ciao! 👋',
  ],
  default: ['Sounds great!', 'Haha, totally agree.', "Let's do it!", 'Nice, see you soon 👋', 'Good idea!'],
};

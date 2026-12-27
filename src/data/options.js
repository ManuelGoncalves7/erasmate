/* Answer options for onboarding and for the travel planner. */

export const PLAN_INTERESTS = [
  ['nightlife', 'Nightlife'],
  ['culture', 'Culture'],
  ['food', 'Food'],
  ['nature', 'Nature'],
  ['architecture', 'Architecture'],
  ['shopping', 'Shopping'],
  ['social', 'Social experiences'],
];

export const DURATIONS = [
  ['day', 'Day trip', 1],
  ['weekend', 'Weekend', 2],
  ['short', '3 days', 3],
  ['week', '5 days', 5],
];

export const TRIP_BUDGETS = [
  ['u50', 'Under €50', 50],
  ['50-100', '€50 to €100', 100],
  ['100-200', '€100 to €200', 200],
  ['200-350', '€200 to €350', 350],
  ['flex', 'Flexible', Infinity],
];

export const STYLES = [
  ['budget', 'Budget', 'Hostels, buses, street food'],
  ['balanced', 'Balanced', 'Mix of comfort and savings'],
  ['comfortable', 'Comfortable', 'Private rooms, trains, restaurants'],
];

export const BUDGETS = [
  ['u100', 'Under €100/month', 100],
  ['100-200', '€100–€200/month', 200],
  ['200-350', '€200–€350/month', 350],
  ['350-500', '€350–€500/month', 500],
  ['flex', 'Flexible budget', 400],
];

export const FREQS = [
  ['weekend', 'Every weekend'],
  ['twice', 'Twice a month'],
  ['once', 'Once a month'],
  ['occasionally', 'Occasionally'],
];

export const GROUP_SIZES = [
  ['small', 'Small groups', '2–5 people'],
  ['medium', 'Medium groups', '6–12 people'],
  ['large', 'Large groups', '12+ people'],
  ['any', 'No preference', 'Whatever feels right'],
];

export const SOCIALS = [
  ['communities', 'Join existing communities', 'users'],
  ['sports', 'Through sports & activities', 'dumbbell'],
  ['trips', 'Through trips', 'plane'],
  ['parties', 'Parties & events', 'party'],
  ['similar', 'People with similar interests', 'sparkles'],
  ['mix', 'A mix of everything', 'compass'],
];

export const WELL = [
  ['routine', 'Maintaining a healthy routine', 'sun'],
  ['people', 'Meeting new people', 'users'],
  ['stress', 'Managing stress', 'leaf'],
  ['lonely', 'Avoiding loneliness', 'heart'],
  ['balance', 'Balancing studies & social life', 'sliders'],
  ['discover', 'Discovering new experiences', 'compass'],
];

/* Navigation entries and the current route (hash-based). */

export const NAV = [
  ['dashboard', 'Dashboard', 'home'],
  ['discover', 'Discover', 'compass'],
  ['planner', 'Travel Planner', 'plane'],
  ['community', 'Community', 'users'],
  ['wellbeing', 'Well-being', 'heart'],
  ['myerasmus', 'My Erasmus', 'calendar'],
  ['profile', 'Profile & Settings', 'user'],
];

export const MOBILE_NAV = [
  ['dashboard', 'Home', 'home'],
  ['discover', 'Discover', 'compass'],
  ['planner', 'Trips', 'plane'],
  ['community', 'Community', 'users'],
  ['wellbeing', 'Well-being', 'heart'],
  ['myerasmus', 'Planner', 'calendar'],
];

export function route() {
  const r = (location.hash || '').replace('#/', '').replace('#', '');
  return NAV.some(n => n[0] === r) ? r : 'dashboard';
}

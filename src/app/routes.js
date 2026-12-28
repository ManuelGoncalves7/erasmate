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

/* Five entries fit on a phone. My Erasmus and Profile open from the top bar. */
export const MOBILE_NAV = [
  ['dashboard', 'Home', 'home'],
  ['discover', 'Discover', 'compass'],
  ['planner', 'Trips', 'plane'],
  ['community', 'Community', 'users'],
  ['wellbeing', 'Well-being', 'heart'],
];

export function route() {
  const r = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
  return NAV.some(n => n[0] === r) ? r : 'dashboard';
}

/* All click handlers, looked up by data-a attribute. */
import { communityActions } from './community-handlers.js';
import { dashboardActions } from './dashboard-handlers.js';
import { discoverActions } from './discover-handlers.js';
import { generalActions } from './general-handlers.js';
import { myerasmusActions } from './myerasmus-handlers.js';
import { onboardingActions } from './onboarding-handlers.js';
import { plannerActions } from './planner-handlers.js';
import { profileActions } from './profile-handlers.js';
import { wellbeingActions } from './wellbeing-handlers.js';

export const A = {
  ...generalActions,
  ...discoverActions,
  ...dashboardActions,
  ...plannerActions,
  ...communityActions,
  ...wellbeingActions,
  ...myerasmusActions,
  ...profileActions,
  ...onboardingActions,
};

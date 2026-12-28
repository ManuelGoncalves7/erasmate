/* Entry point: loads the saved state and starts the app. */
import { scheduleAccept } from './actions/connections.js';
import { openSharedTrip } from './actions/shared-trip.js';
import { initEvents } from './app/events.js';
import { registerPages, render } from './app/router.js';
import { applyTheme } from './app/theme.js';
import { renderShell } from './components/shell.js';
import { communityPage, communityAfter } from './pages/community.js';
import { dashboardAfter, dashboardPage } from './pages/dashboard.js';
import { discoverPage } from './pages/discover.js';
import { myerasmusPage } from './pages/myerasmus.js';
import { openOnboarding } from './pages/onboarding.js';
import { plannerPage } from './pages/planner.js';
import { profilePage } from './pages/profile.js';
import { wellbeingPage } from './pages/wellbeing.js';
import { load, S } from './state/store.js';

import '@fontsource-variable/inter';
import './styles/main.css';

registerPages(
  {
    dashboard: dashboardPage,
    discover: discoverPage,
    planner: plannerPage,
    community: communityPage,
    wellbeing: wellbeingPage,
    myerasmus: myerasmusPage,
    profile: profilePage,
  },
  { dashboard: dashboardAfter, community: communityAfter },
);

load();
applyTheme();
initEvents();
renderShell();
render();
Object.entries(S.connections).forEach(([id, st]) => {
  if (st === 'pending') scheduleAccept(id);
});
if (!S.onboarded) openOnboarding(0);
else openSharedTrip();

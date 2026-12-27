/* Click handlers, one per data-a attribute. Profile and settings. */
import { copyText, downloadFile } from './share.js';
import { render } from '../app/router.js';
import { applyTheme } from '../app/theme.js';
import { openModal, confirmModal } from '../components/modal.js';
import { renderShell } from '../components/shell.js';
import { toast } from '../components/toast.js';
import { INT } from '../data/interests.js';
import { creditsModal, editProfileModal } from '../modals/profile.js';
import { openOnboarding } from '../pages/onboarding.js';
import { invalidateItems } from '../services/items.js';
import { appUrl } from '../services/trip-link.js';
import { S, resetState } from '../state/store.js';
import { ui } from '../state/ui.js';

export const profileActions = {
  'edit-profile': () => openModal(editProfileModal, { live: false }),
  'share-profile': () =>
    copyText(
      `${S.profile.name}, on Erasmus in ${S.profile.city}. Likes ${S.profile.interests.map(i => INT[i].label.toLowerCase()).join(', ')}\nMeet me on ERASMATE: ${appUrl()}`,
    ),
  credits: () => openModal(creditsModal),
  export: () => {
    downloadFile('erasmate-data.json', JSON.stringify(S, null, 2), 'application/json');
    toast('Your data was exported as JSON.');
  },
  reset: () =>
    confirmModal(
      'Reset demo data?',
      'This clears your joined activities, trips, messages, mood check-ins and preferences on this device, and restarts onboarding.',
      'Reset everything',
      () => {
        resetState();
        invalidateItems();
        ui.plan = null;
        ui.trip = null;
        applyTheme();
        renderShell();
        render();
        openOnboarding(0);
      },
      true,
    ),
};

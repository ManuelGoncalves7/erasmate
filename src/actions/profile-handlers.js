/* Click handlers, one per data-a attribute. Profile and settings. */
import { copyText, downloadFile } from './share.js';
import { render } from '../app/router.js';
import { applyTheme } from '../app/theme.js';
import { openModal, confirmModal } from '../components/modal.js';
import { renderShell } from '../components/shell.js';
import { toast } from '../components/toast.js';
import { editProfileModal } from '../modals/profile.js';
import { openOnboarding } from '../pages/onboarding.js';
import { invalidateItems } from '../services/items.js';
import { S, resetState } from '../state/store.js';
import { ui } from '../state/ui.js';

export const profileActions = {
  'edit-profile': () => openModal(editProfileModal, { live: false }),
  'share-profile': () =>
    copyText(`https://erasmate.app/u/${encodeURIComponent(S.profile.name.toLowerCase())}`),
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
        ui.planState = 'empty';
        applyTheme();
        renderShell();
        render();
        openOnboarding(0);
      },
      true,
    ),
};

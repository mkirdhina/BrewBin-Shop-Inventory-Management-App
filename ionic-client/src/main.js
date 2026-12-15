import '@ionic/core/css/core.css';
import '@ionic/core/css/normalize.css';
import '@ionic/core/css/structure.css';
import '@ionic/core/css/typography.css';
import '@ionic/core/css/padding.css';
import '@ionic/core/css/flex-utils.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import './theme/variables.css';
import './theme/app.css';

import { setupIonic } from './ionic.js';
import { onUnauthorized } from './api.js';
import { goTo } from './state.js';
import { showToast } from './ui/feedback.js';
import './components/item-card.js';
import './pages/page-login.js';
import './pages/page-register.js';
import './pages/page-forgot-password.js';
import './pages/page-inventory.js';
import './pages/page-item-detail.js';
import './pages/page-item-form.js';

setupIonic();

// Any inventory call that finds the PHP session gone sends the user back to Login.
onUnauthorized(() => {
  showToast('Session ended, please log in again', 'warning');
  goTo('/login', 'root');
});

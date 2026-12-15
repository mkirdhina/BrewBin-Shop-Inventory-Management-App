import '@ionic/core/css/core.css';
import '@ionic/core/css/normalize.css';
import '@ionic/core/css/structure.css';
import '@ionic/core/css/typography.css';
import '@ionic/core/css/padding.css';
import '@ionic/core/css/flex-utils.css';
import './theme/variables.css';
import './theme/app.css';

import { setupIonic } from './ionic.js';
import { onUnauthorized } from './api.js';
import { goTo } from './state.js';
import { showToast } from './ui/feedback.js';
import './components/item-card.js';
import './pages/page-login.js';
import './pages/page-inventory.js';
import './pages/page-item-detail.js';

setupIonic();

// Any inventory call that finds the PHP session gone sends the user back to Login.
onUnauthorized(() => {
  showToast('Session ended, please log in again', 'warning');
  goTo('/login', 'root');
});

// Placeholder pages; replaced task by task.
for (const [tag, name] of [
  ['page-item-form', 'Item form'],
]) {
  if (!customElements.get(tag)) {
    customElements.define(tag, class extends HTMLElement {
      connectedCallback() {
        this.classList.add('ion-page');
        this.innerHTML = `<ion-header><ion-toolbar><ion-title>${name}</ion-title></ion-toolbar></ion-header><ion-content class="ion-padding">${name} placeholder</ion-content>`;
      }
    });
  }
}

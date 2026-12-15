import '@ionic/core/css/core.css';
import '@ionic/core/css/normalize.css';
import '@ionic/core/css/structure.css';
import '@ionic/core/css/typography.css';
import '@ionic/core/css/padding.css';
import '@ionic/core/css/flex-utils.css';
import './theme/variables.css';
import './theme/app.css';

import { setupIonic } from './ionic.js';

setupIonic();

// Placeholder pages; replaced task by task.
for (const [tag, name] of [
  ['page-login', 'Login'],
  ['page-inventory', 'Inventory'],
  ['page-item-detail', 'Item'],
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

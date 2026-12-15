import { modalController } from '@ionic/core/components';
import { validateDateRange } from '../lib/validate.js';

/** Bottom sheet content: start date, end date, Apply / Clear. */
class DateFilterSheet extends HTMLElement {
  connectedCallback() {
    const start = this.start ?? '';
    const end = this.end ?? '';
    this.innerHTML = `
      <div class="sheet">
        <h2 class="sheet-title"><ion-icon name="calendar-outline"></ion-icon> Filter by date received</h2>
        <p class="sheet-help">Show items received on or between these dates.</p>
        <ion-list lines="none">
          <ion-item>
            <ion-input name="start" type="date" label="Start date" label-placement="stacked" fill="outline" value="${start}"></ion-input>
          </ion-item>
          <ion-item>
            <ion-input name="end" type="date" label="End date" label-placement="stacked" fill="outline" value="${end}"></ion-input>
          </ion-item>
        </ion-list>
        <p class="form-message" role="alert" hidden></p>
        <div class="sheet-actions">
          <ion-button class="sheet-clear" fill="outline" color="secondary">Clear</ion-button>
          <ion-button class="sheet-apply" expand="block">Apply filter</ion-button>
        </div>
      </div>`;

    this.message = this.querySelector('.form-message');
    this.querySelector('.sheet-apply').addEventListener('click', () => this.apply());
    this.querySelector('.sheet-clear').addEventListener('click', () => this.modal().dismiss({ clear: true }, 'clear'));
  }

  modal() {
    return this.closest('ion-modal');
  }

  apply() {
    const start = this.querySelector('ion-input[name="start"]').value ?? '';
    const end = this.querySelector('ion-input[name="end"]').value ?? '';
    const check = validateDateRange(start, end);
    if (!check.valid) {
      this.message.textContent = check.message;
      this.message.hidden = false;
      return; // stay open, nothing sent
    }
    this.modal().dismiss({ start, end }, 'apply');
  }
}

if (!customElements.get('date-filter-sheet')) customElements.define('date-filter-sheet', DateFilterSheet);

/**
 * Open the sheet. Resolves {start, end} to apply, {clear: true} to clear,
 * or null if the user closed it.
 */
export async function openDateFilter(current = null) {
  const modal = await modalController.create({
    component: 'date-filter-sheet',
    componentProps: { start: current?.start, end: current?.end },
    breakpoints: [0, 0.55, 0.85],
    initialBreakpoint: 0.55,
    handle: true,
  });
  await modal.present();
  const { data, role } = await modal.onDidDismiss();
  return role === 'apply' || role === 'clear' ? data : null;
}

import { deleteItem } from '../api.js';
import { escapeHtml, formatDate, formatPrice } from '../lib/format.js';
import { getSelectedItem, goTo } from '../state.js';
import { confirmDelete, showError, showToast } from '../ui/feedback.js';
import { PLACEHOLDER_IMAGE } from '../mock-data.js';
import '../components/stock-badge.js';
import { categoryTone } from '../lib/item-form.js';

class PageItemDetail extends HTMLElement {
  connectedCallback() {
    this.classList.add('ion-page');
    const item = getSelectedItem();
    if (!item) {
      // Opened directly (e.g. page reload): nothing to show, go back to the list.
      this.innerHTML = '<ion-content></ion-content>';
      queueMicrotask(() => goTo('/inventory', 'root'));
      return;
    }
    this.item = item;
    this.innerHTML = `
      <ion-header>
        <ion-toolbar>
          <ion-buttons slot="start"><ion-back-button default-href="/inventory"></ion-back-button></ion-buttons>
          <ion-title>Item details</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content>
        <img class="detail-img tone-${categoryTone(item.category)}" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.item_name)}" />
        <div class="detail-body">
          <h1 class="detail-name">${escapeHtml(item.item_name)}</h1>
          <stock-badge quantity="${Number(item.quantity)}" unit="${escapeHtml(item.unit)}"></stock-badge>
          <ion-list class="detail-list" lines="full">
            <ion-item><ion-icon slot="start" name="layers-outline"></ion-icon><ion-label>Category</ion-label><ion-note slot="end">${escapeHtml(item.category)}</ion-note></ion-item>
            <ion-item><ion-icon slot="start" name="cube-outline"></ion-icon><ion-label>Quantity</ion-label><ion-note slot="end">${Number(item.quantity)} ${escapeHtml(item.unit)}</ion-note></ion-item>
            <ion-item><ion-icon slot="start" name="pricetag-outline"></ion-icon><ion-label>Unit price</ion-label><ion-note slot="end">${formatPrice(item.unit_price)} / ${escapeHtml(item.unit)}</ion-note></ion-item>
            <ion-item><ion-icon slot="start" name="calendar-outline"></ion-icon><ion-label>Date received</ion-label><ion-note slot="end">${formatDate(item.date_received)}</ion-note></ion-item>
            <ion-item><ion-icon slot="start" name="cafe-outline"></ion-icon><ion-label>Item ID</ion-label><ion-note slot="end">#${Number(item.item_id)}</ion-note></ion-item>
          </ion-list>
        </div>
      </ion-content>
      <ion-footer class="detail-footer">
        <ion-toolbar>
          <div class="detail-actions">
            <ion-button class="delete-button" fill="outline" color="danger">
              <ion-icon slot="start" name="trash-outline"></ion-icon> Delete
            </ion-button>
            <ion-button class="edit-button" fill="solid" color="primary">
              <ion-icon slot="start" name="create-outline"></ion-icon> Edit
            </ion-button>
          </div>
        </ion-toolbar>
      </ion-footer>`;

    const img = this.querySelector('.detail-img');
    img.addEventListener('error', () => { img.src = PLACEHOLDER_IMAGE; }, { once: true });
    this.querySelector('.edit-button').addEventListener('click', () => goTo('/item/edit'));
    this.deleteButton = this.querySelector('.delete-button');
    this.deleteButton.addEventListener('click', () => this.confirmAndDelete());
  }

  // Not named remove(): that is HTMLElement's own method, which the router calls.
  async confirmAndDelete() {
    if (this.deleteButton.disabled) return;
    this.deleteButton.disabled = true; // before the dialog, so a double tap opens only one
    const confirmed = await confirmDelete(this.item.item_name);
    if (!confirmed) {
      this.deleteButton.disabled = false;
      return;
    }
    try {
      await deleteItem(this.item.item_id);
      showToast('Item deleted');
      goTo('/inventory', 'back');
    } catch (err) {
      showError(err);
      this.deleteButton.disabled = false;
    }
  }
}

if (!customElements.get('page-item-detail')) customElements.define('page-item-detail', PageItemDetail);

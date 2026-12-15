import './stock-badge.js';
import { escapeHtml, formatPrice } from '../lib/format.js';
import { categoryTone } from '../lib/item-form.js';
import { PLACEHOLDER_IMAGE } from '../mock-data.js';

/** <item-card> with .item set; fires 'item-select' (detail: item) when tapped. */
class ItemCard extends HTMLElement {
  set item(value) {
    this._item = value;
    if (this.isConnected) this.render();
  }

  get item() { return this._item; }

  connectedCallback() { this.render(); }

  render() {
    const i = this._item;
    if (!i) return;
    this.innerHTML = `
      <ion-card button class="item-card">
        <div class="item-card-row">
          <img class="item-card-img tone-${categoryTone(i.category)}" src="${escapeHtml(i.image_url)}" alt="${escapeHtml(i.item_name)}" loading="lazy" />
          <div class="item-card-body">
            <h2 class="item-card-name">${escapeHtml(i.item_name)}</h2>
            <p class="item-card-meta">${escapeHtml(i.category)} · ${formatPrice(i.unit_price)}</p>
            <stock-badge quantity="${Number(i.quantity)}" unit="${escapeHtml(i.unit)}"></stock-badge>
          </div>
        </div>
      </ion-card>`;
    const img = this.querySelector('img');
    img.addEventListener('error', () => { img.src = PLACEHOLDER_IMAGE; }, { once: true });
    this.querySelector('ion-card').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('item-select', { detail: this._item, bubbles: true }));
    });
  }
}

if (!customElements.get('item-card')) customElements.define('item-card', ItemCard);

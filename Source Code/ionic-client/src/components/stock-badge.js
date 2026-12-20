import { stockLevel, stockColor, stockText } from '../lib/stock.js';
import { escapeHtml } from '../lib/format.js';

/** <stock-badge quantity="12" unit="kg"> — colored badge: green / orange / red. */
class StockBadge extends HTMLElement {
  static observedAttributes = ['quantity', 'unit'];

  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  render() {
    const quantity = Number(this.getAttribute('quantity') ?? 0);
    const unit = this.getAttribute('unit') ?? '';
    const level = stockLevel(quantity);
    this.innerHTML = `
      <ion-badge class="stock-badge stock-${level}" color="${stockColor(level)}">
        <span class="stock-qty">${quantity} ${escapeHtml(unit)}</span>
        <span class="stock-text">· ${stockText(level)}</span>
      </ion-badge>`;
  }
}

if (!customElements.get('stock-badge')) customElements.define('stock-badge', StockBadge);

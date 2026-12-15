import { describe, it, expect, vi } from 'vitest';
import { escapeHtml } from '../src/lib/format.js';
import { setSelectedItem, getSelectedItem } from '../src/state.js';
import '../src/components/stock-badge.js';
import '../src/components/item-card.js';

const item = {
  item_id: 1, item_name: 'Jasmine Green Tea', category: 'Tea', quantity: 12, unit: 'kg',
  unit_price: 45, date_received: '2026-11-20', image_url: 'images/items/jasmine-tea.svg',
};

describe('escapeHtml', () => {
  it('escapes markup in names typed by users', () => {
    expect(escapeHtml('<b>"Tea" & co\'s</b>')).toBe('&lt;b&gt;&quot;Tea&quot; &amp; co&#39;s&lt;/b&gt;');
  });
});

describe('selected item state', () => {
  it('stores and returns the selected item', () => {
    setSelectedItem(item);
    expect(getSelectedItem()).toEqual(item);
  });
});

describe('<stock-badge>', () => {
  it('shows quantity with unit and a green color when in stock', () => {
    const el = document.createElement('stock-badge');
    el.setAttribute('quantity', '12');
    el.setAttribute('unit', 'kg');
    document.body.append(el);
    const badge = el.querySelector('ion-badge');
    expect(badge.getAttribute('color')).toBe('success');
    expect(el.textContent).toContain('12 kg');
    expect(el.textContent).toContain('In stock');
  });
  it('turns orange when low', () => {
    const el = document.createElement('stock-badge');
    el.setAttribute('quantity', '3');
    el.setAttribute('unit', 'kg');
    document.body.append(el);
    expect(el.querySelector('ion-badge').getAttribute('color')).toBe('warning');
  });
  it('turns red at zero', () => {
    const el = document.createElement('stock-badge');
    el.setAttribute('quantity', '0');
    el.setAttribute('unit', 'kg');
    document.body.append(el);
    expect(el.querySelector('ion-badge').getAttribute('color')).toBe('danger');
    expect(el.textContent).toContain('Out of stock');
  });
});

describe('<item-card>', () => {
  it('shows name, category, price and photo', () => {
    const card = document.createElement('item-card');
    card.item = item;
    document.body.append(card);
    expect(card.textContent).toContain('Jasmine Green Tea');
    expect(card.textContent).toContain('Tea');
    expect(card.textContent).toContain('RM 45.00');
    expect(card.querySelector('img').getAttribute('src')).toBe('images/items/jasmine-tea.svg');
    expect(card.querySelector('img').getAttribute('alt')).toBe('Jasmine Green Tea');
  });
  it('does not render markup from the item name', () => {
    const card = document.createElement('item-card');
    card.item = { ...item, item_name: '<img src=x onerror=alert(1)>' };
    document.body.append(card);
    expect(card.querySelectorAll('img').length).toBe(1);
  });
  it('dispatches item-select with the item when tapped', () => {
    const card = document.createElement('item-card');
    card.item = item;
    document.body.append(card);
    const spy = vi.fn();
    card.addEventListener('item-select', (e) => spy(e.detail));
    card.querySelector('ion-card').click();
    expect(spy).toHaveBeenCalledWith(item);
  });
});

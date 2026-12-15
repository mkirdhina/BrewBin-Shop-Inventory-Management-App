import { describe, it, expect } from 'vitest';
import { buildItemForm, selectMarkup, CATEGORIES, UNITS } from '../src/lib/item-form.js';

const values = {
  item_name: '  Matcha  ', category: 'Tea', quantity: '5', unit: 'kg', unit_price: '120', date_received: '2026-12-10',
};

describe('buildItemForm', () => {
  it('uses the agreed field names with trimmed values', () => {
    const fd = buildItemForm(values);
    expect(fd.get('item_name')).toBe('Matcha');
    expect(fd.get('category')).toBe('Tea');
    expect(fd.get('quantity')).toBe('5');
    expect(fd.get('unit')).toBe('kg');
    expect(fd.get('unit_price')).toBe('120');
    expect(fd.get('date_received')).toBe('2026-12-10');
  });
  it('adds item_id when editing', () => {
    expect(buildItemForm(values, { itemId: 7 }).get('item_id')).toBe('7');
  });
  it('has no item_id when adding', () => {
    expect(buildItemForm(values).has('item_id')).toBe(false);
  });
  it('attaches the photo as a JPEG file named image', () => {
    const blob = new Blob(['x'], { type: 'image/jpeg' });
    const file = buildItemForm(values, { image: blob }).get('image');
    expect(file).toBeInstanceOf(Blob);
    expect(file.name).toMatch(/\.jpg$/);
  });
  it('sends no image field when the photo is unchanged', () => {
    expect(buildItemForm(values).has('image')).toBe(false);
  });
});

describe('selectMarkup', () => {
  const render = (html) => {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.querySelector('ion-select');
  };
  it('pre-selects the saved value on the ion-select itself (edit mode)', () => {
    const select = render(selectMarkup({ name: 'category', label: 'Category', placeholder: 'Choose', list: CATEGORIES, selected: 'Syrups & Mixes' }));
    expect(select.getAttribute('value')).toBe('Syrups & Mixes');
    expect(select.querySelectorAll('ion-select-option').length).toBe(4);
  });
  it('has no value when nothing is saved (add mode)', () => {
    const select = render(selectMarkup({ name: 'unit', label: 'Unit', placeholder: 'Unit', list: UNITS }));
    expect(select.hasAttribute('value')).toBe(false);
  });
});

describe('form options', () => {
  it('lists the four BrewBin categories', () => {
    expect(CATEGORIES).toEqual(['Tea', 'Coffee', 'Syrups & Mixes', 'Cups & Packaging']);
  });
  it('lists the supply units', () => {
    expect(UNITS).toEqual(['kg', 'g', 'box', 'bottle', 'pack', 'pcs']);
  });
});

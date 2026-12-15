// Options and request body for the Add / Edit item form.
import { escapeHtml } from './format.js';

export const CATEGORIES = ['Tea', 'Coffee', 'Syrups & Mixes', 'Cups & Packaging'];
export const UNITS = ['kg', 'g', 'box', 'bottle', 'pack', 'pcs'];

/**
 * <ion-select> markup. The saved value goes on ion-select's own `value`
 * (ion-select-option has no `selected` attribute), so Edit shows it.
 */
export function selectMarkup({ name, label, placeholder, list, selected }) {
  const value = selected ? ` value="${escapeHtml(selected)}"` : '';
  const opts = list
    .map((v) => `<ion-select-option value="${escapeHtml(v)}">${escapeHtml(v)}</ion-select-option>`)
    .join('');
  return `<ion-select name="${name}" label="${escapeHtml(label)}" label-placement="stacked" fill="outline"
    placeholder="${escapeHtml(placeholder)}" interface="alert"${value}>${opts}</ion-select>`;
}

const FIELDS =['item_name', 'category', 'quantity', 'unit', 'unit_price', 'date_received'];

/**
 * Multipart body for add_item.php / update_item.php.
 * image: the resized JPEG Blob, or nothing when the photo is unchanged.
 */
export function buildItemForm(values, { itemId, image } = {}) {
  const fd = new FormData();
  if (itemId !== undefined && itemId !== null) fd.append('item_id', String(itemId));
  for (const field of FIELDS) fd.append(field, String(values[field] ?? '').trim());
  if (image) fd.append('image', image, `item-${Date.now()}.jpg`);
  return fd;
}

const TONES = { Tea: 'tea', Coffee: 'coffee', 'Syrups & Mixes': 'syrup', 'Cups & Packaging': 'pack' };

/** Colour name used to tint each category's photo tile. */
export function categoryTone(category) {
  return TONES[category] ?? 'other';
}

import { describe, it, expect } from 'vitest';
import { validateLogin, validateItem, validateDateRange, normalizeSearch, isImageFile } from '../src/lib/validate.js';

describe('validateLogin', () => {
  it('requires a username', () => {
    expect(validateLogin({ username: '', password: 'x' }).errors.username).toBeTruthy();
  });
  it('requires a password', () => {
    expect(validateLogin({ username: 'demo', password: '' }).errors.password).toBeTruthy();
  });
  it('treats spaces-only username as empty', () => {
    expect(validateLogin({ username: '   ', password: 'x' }).valid).toBe(false);
  });
  it('accepts both filled', () => {
    expect(validateLogin({ username: 'demo', password: 'x' })).toEqual({ valid: true, errors: {} });
  });
});

describe('validateItem', () => {
  const good = { item_name: 'Matcha', category: 'Tea', quantity: '5', unit: 'kg', unit_price: '120', date_received: '2026-12-10' };
  const photo = { type: 'image/jpeg' };

  it('accepts a complete item when no image is required', () => {
    expect(validateItem(good, { requireImage: false }).valid).toBe(true);
  });
  it('accepts a complete item with an image when one is required', () => {
    expect(validateItem({ ...good, image: photo }, { requireImage: true }).valid).toBe(true);
  });
  it('rejects a missing name', () => {
    expect(validateItem({ ...good, item_name: ' ' }, { requireImage: false }).errors.item_name).toBeTruthy();
  });
  it('rejects a missing category', () => {
    expect(validateItem({ ...good, category: '' }, { requireImage: false }).errors.category).toBeTruthy();
  });
  it('rejects a missing unit', () => {
    expect(validateItem({ ...good, unit: '' }, { requireImage: false }).errors.unit).toBeTruthy();
  });
  it('rejects a missing date', () => {
    expect(validateItem({ ...good, date_received: '' }, { requireImage: false }).errors.date_received).toBeTruthy();
  });
  it('rejects a decimal quantity', () => {
    expect(validateItem({ ...good, quantity: '12.5' }, { requireImage: false }).errors.quantity).toBeTruthy();
  });
  it('rejects a negative quantity', () => {
    expect(validateItem({ ...good, quantity: '-1' }, { requireImage: false }).errors.quantity).toBeTruthy();
  });
  it('accepts zero quantity (out of stock)', () => {
    expect(validateItem({ ...good, quantity: '0' }, { requireImage: false }).valid).toBe(true);
  });
  it('rejects a non-numeric price', () => {
    expect(validateItem({ ...good, unit_price: 'abc' }, { requireImage: false }).errors.unit_price).toBeTruthy();
  });
  it('rejects a negative price', () => {
    expect(validateItem({ ...good, unit_price: '-2' }, { requireImage: false }).errors.unit_price).toBeTruthy();
  });
  it('requires an image on add', () => {
    expect(validateItem(good, { requireImage: true }).errors.image).toBeTruthy();
  });
  it('rejects a non-image file', () => {
    expect(validateItem({ ...good, image: { type: 'application/pdf' } }, { requireImage: true }).errors.image)
      .toBe('Please choose an image file');
  });
});

describe('isImageFile', () => {
  it('accepts an image MIME type', () => expect(isImageFile({ type: 'image/jpeg', name: 'a' })).toBe(true));
  it('accepts a photo whose picker reports no type, by extension', () => {
    expect(isImageFile({ type: '', name: 'IMG_2041.JPG' })).toBe(true);
  });
  it('rejects a PDF', () => expect(isImageFile({ type: 'application/pdf', name: 'a.pdf' })).toBe(false));
  it('rejects an untyped non-image', () => expect(isImageFile({ type: '', name: 'notes.txt' })).toBe(false));
});

describe('validateItem with an untyped photo', () => {
  it('accepts a photo with an empty type but an image extension', () => {
    const good = { item_name: 'Matcha', category: 'Tea', quantity: '5', unit: 'kg', unit_price: '120', date_received: '2026-12-10' };
    expect(validateItem({ ...good, image: { type: '', name: 'photo.jpeg' } }, { requireImage: true }).valid).toBe(true);
  });
});

describe('validateDateRange', () => {
  it('rejects end before start with the exact message', () => {
    expect(validateDateRange('2026-12-10', '2026-12-01'))
      .toEqual({ valid: false, message: 'End date must be on or after start date' });
  });
  it('accepts the same day', () => {
    expect(validateDateRange('2026-12-10', '2026-12-10').valid).toBe(true);
  });
  it('asks for both dates when one is missing', () => {
    expect(validateDateRange('2026-12-10', '')).toEqual({ valid: false, message: 'Choose both dates' });
  });
});

describe('normalizeSearch', () => {
  it('treats spaces-only as empty', () => expect(normalizeSearch('   ')).toBe(''));
  it('trims around a term', () => expect(normalizeSearch('  tea ')).toBe('tea'));
  it('handles undefined', () => expect(normalizeSearch(undefined)).toBe(''));
});

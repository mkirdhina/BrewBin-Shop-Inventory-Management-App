import { describe, it, expect } from 'vitest';
import { stockCounts } from '../src/lib/query.js';
import { categoryTone } from '../src/lib/item-form.js';

describe('stockCounts', () => {
  it('counts all items, those needing restock (0–10) and those out of stock', () => {
    const items = [{ quantity: 24 }, { quantity: 10 }, { quantity: 1 }, { quantity: 0 }, { quantity: 11 }];
    expect(stockCounts(items)).toEqual({ total: 5, restock: 3, out: 1 });
  });
  it('is all zeros for an empty list', () => {
    expect(stockCounts([])).toEqual({ total: 0, restock: 0, out: 0 });
  });
});

describe('categoryTone', () => {
  it('gives each category its own colour name', () => {
    expect(categoryTone('Tea')).toBe('tea');
    expect(categoryTone('Coffee')).toBe('coffee');
    expect(categoryTone('Syrups & Mixes')).toBe('syrup');
    expect(categoryTone('Cups & Packaging')).toBe('pack');
  });
  it('falls back to a neutral tone for anything else', () => {
    expect(categoryTone('Something new')).toBe('other');
    expect(categoryTone(undefined)).toBe('other');
  });
});

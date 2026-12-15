import { describe, it, expect } from 'vitest';
import { stockLevel, stockColor, stockText } from '../src/lib/stock.js';
import { formatPrice } from '../src/lib/format.js';

describe('stockLevel', () => {
  it('is ok above 10', () => expect(stockLevel(11)).toBe('ok'));
  it('is low at 10', () => expect(stockLevel(10)).toBe('low'));
  it('is low at 1', () => expect(stockLevel(1)).toBe('low'));
  it('is out at 0', () => expect(stockLevel(0)).toBe('out'));
  it('accepts numeric strings from the API', () => expect(stockLevel('25')).toBe('ok'));
});

describe('stock badge color and text', () => {
  it('maps levels to Ionic colors', () => {
    expect(stockColor('ok')).toBe('success');
    expect(stockColor('low')).toBe('warning');
    expect(stockColor('out')).toBe('danger');
  });
  it('maps levels to labels', () => {
    expect(stockText('ok')).toBe('In stock');
    expect(stockText('low')).toBe('Low');
    expect(stockText('out')).toBe('Out of stock');
  });
});

describe('formatPrice', () => {
  it('formats numbers as RM with 2 decimals', () => expect(formatPrice(45)).toBe('RM 45.00'));
  it('formats numeric strings', () => expect(formatPrice('3.5')).toBe('RM 3.50'));
});

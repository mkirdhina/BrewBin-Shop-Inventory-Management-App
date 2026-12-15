import { describe, it, expect } from 'vitest';
import { chooseQuery, summarize } from '../src/lib/query.js';

describe('chooseQuery', () => {
  it('loads everything with no search', () => {
    expect(chooseQuery({ search: '' })).toEqual({ kind: 'all' });
  });
  it('loads everything when the search is only spaces', () => {
    expect(chooseQuery({ search: '   ' })).toEqual({ kind: 'all' });
  });
  it('searches with the trimmed term', () => {
    expect(chooseQuery({ search: '  tea ' })).toEqual({ kind: 'search', term: 'tea' });
  });
});

describe('summarize', () => {
  it('counts items and low or out-of-stock items', () => {
    const items = [{ quantity: 24 }, { quantity: 3 }, { quantity: 0 }, { quantity: 10 }];
    expect(summarize(items)).toBe('4 items · 3 need restocking');
  });
  it('uses singular for one item', () => {
    expect(summarize([{ quantity: 50 }])).toBe('1 item');
  });
});

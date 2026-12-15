import { describe, it, expect } from 'vitest';
import { chooseQuery, summarize } from '../src/lib/query.js';
import { formatDate, formatRange } from '../src/lib/format.js';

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
  it('filters by date when a range is set', () => {
    expect(chooseQuery({ search: '', range: { start: '2026-12-01', end: '2026-12-05' } }))
      .toEqual({ kind: 'filter', start: '2026-12-01', end: '2026-12-05' });
  });
});

describe('formatDate and formatRange', () => {
  it('formats an ISO date without a time-zone shift', () => {
    expect(formatDate('2026-12-01')).toBe('1 Dec 2026');
  });
  it('formats a range in one year compactly', () => {
    expect(formatRange('2026-12-01', '2026-12-05')).toBe('1 Dec – 5 Dec 2026');
  });
  it('shows both years when the range crosses a year', () => {
    expect(formatRange('2026-12-28', '2027-01-03')).toBe('28 Dec 2026 – 3 Jan 2027');
  });
});

describe('summarize', () => {
  it('counts items and low or out-of-stock items', () => {
    const items = [{ quantity: 24 }, { quantity: 3 }, { quantity: 0 }, { quantity: 10 }];
    expect(summarize(items)).toBe('4 items · 3 need restocking');
  });
  it('uses singular verb when one item needs restocking', () => {
    expect(summarize([{ quantity: 50 }, { quantity: 2 }])).toBe('2 items · 1 needs restocking');
  });
  it('uses singular for one item', () => {
    expect(summarize([{ quantity: 50 }])).toBe('1 item');
  });
});

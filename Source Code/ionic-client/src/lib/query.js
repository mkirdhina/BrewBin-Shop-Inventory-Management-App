import { normalizeSearch } from './validate.js';
import { stockLevel } from './stock.js';

/** Decide which list request to make. Search and date filter never combine. */
export function chooseQuery({ search, range = null }) {
  if (range) return { kind: 'filter', start: range.start, end: range.end };
  const term = normalizeSearch(search);
  if (term) return { kind: 'search', term };
  return { kind: 'all' };
}

/** "15 items · 4 need restocking" line above the list. */
export function summarize(items) {
  const count = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
  const restock = items.filter((i) => stockLevel(i.quantity) !== 'ok').length;
  return restock ? `${count} · ${restock} ${restock === 1 ? 'needs' : 'need'} restocking` : count;
}

/** Items for a stock tile: 'restock' (0–10 left), 'out' (none left) or 'all'. */
export function filterByStock(items, view) {
  if (view === 'restock') return items.filter((i) => stockLevel(i.quantity) !== 'ok');
  if (view === 'out') return items.filter((i) => stockLevel(i.quantity) === 'out');
  return items;
}

/** Numbers for the panel above the list. */
export function stockCounts(items) {
  const levels = items.map((i) => stockLevel(i.quantity));
  return {
    total: items.length,
    restock: levels.filter((l) => l !== 'ok').length,
    out: levels.filter((l) => l === 'out').length,
  };
}

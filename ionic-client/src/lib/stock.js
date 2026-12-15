// Stock badge rule: > 10 in stock, 1–10 low, 0 out of stock.
export const LOW_STOCK_MAX = 10;

export function stockLevel(quantity) {
  const qty = Number(quantity);
  if (qty <= 0) return 'out';
  if (qty <= LOW_STOCK_MAX) return 'low';
  return 'ok';
}

const COLORS = { ok: 'success', low: 'warning', out: 'danger' };
const TEXTS = { ok: 'In stock', low: 'Low', out: 'Out of stock' };

export const stockColor = (level) => COLORS[level];
export const stockText = (level) => TEXTS[level];

export function formatPrice(value) {
  return `RM ${Number(value).toFixed(2)}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-01" -> "1 Dec 2026". Reads the parts directly, so no time-zone shift. */
export function formatDate(isoDate, { withYear = true } = {}) {
  if (!isoDate) return '';
  const [y, m, d] = String(isoDate).slice(0, 10).split('-').map(Number);
  return withYear ? `${d} ${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]}`;
}

/** "1 Dec – 5 Dec 2026", or both years when the range crosses a year. */
export function formatRange(start, end) {
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${formatDate(start, { withYear: !sameYear })} – ${formatDate(end)}`;
}

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text before putting it inside an innerHTML template. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ENTITIES[ch]);
}

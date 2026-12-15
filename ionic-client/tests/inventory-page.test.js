import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/api.js', () => ({
  getItems: vi.fn(),
  searchItems: vi.fn(),
  filterItems: vi.fn(),
  logout: vi.fn(),
}));
vi.mock('../src/ui/feedback.js', () => ({ showError: vi.fn(), showToast: vi.fn() }));
vi.mock('../src/components/date-filter-sheet.js', () => ({ openDateFilter: vi.fn() }));

const api = await import('../src/api.js');
const { setListView } = await import('../src/state.js');
await import('../src/pages/page-inventory.js');

const item = {
  item_id: 1, item_name: 'Caramel Syrup 750ml', category: 'Syrups & Mixes', quantity: 20, unit: 'bottle',
  unit_price: 29, date_received: '2026-12-02', image_url: 'images/items/caramel-syrup.svg',
};

function mountPage() {
  const page = document.createElement('page-inventory');
  document.body.append(page);
  return page;
}

describe('<page-inventory>', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    vi.clearAllMocks();
    setListView({ search: '', range: null, stock: 'all' });
  });

  it('shows a load error with Retry, not "No items found", when the first load fails', async () => {
    api.getItems.mockRejectedValueOnce(Object.assign(new Error('No internet connection.'), { status: 0 }));
    const page = mountPage();
    await page.load();
    expect(page.querySelector('.empty-state h2').textContent).toBe("Couldn't load stock");
    expect(page.querySelector('.empty-clear').textContent).toBe('Retry');
    expect(page.querySelector('.empty-clear').hidden).toBe(false);
  });

  it('retries the load when Retry is tapped', async () => {
    api.getItems.mockRejectedValueOnce(Object.assign(new Error('x'), { status: 500 }));
    api.getItems.mockResolvedValueOnce([item]);
    const page = mountPage();
    await page.load();
    page.querySelector('.empty-clear').click();
    await vi.waitFor(() => expect(page.querySelectorAll('item-card').length).toBe(1));
  });

  it('shows restock, out-of-stock and item counts above the list', async () => {
    api.getItems.mockResolvedValueOnce([item, { ...item, item_id: 2, quantity: 4 }, { ...item, item_id: 3, quantity: 0 }]);
    const page = mountPage();
    await page.load();
    const count = (k) => page.querySelector(`[data-count="${k}"]`).textContent;
    expect([count('restock'), count('out'), count('total')]).toEqual(['2', '1', '3']);
    expect(page.querySelector('.stock-tile[data-view="out"]').classList.contains('has-out')).toBe(true);
  });

  const mixed = () => [item, { ...item, item_id: 2, quantity: 4 }, { ...item, item_id: 3, quantity: 0 }];
  const shownIds = (page) => [...page.querySelectorAll('item-card')].map((c) => c.item.item_id);
  const tile = (page, view) => page.querySelector(`.stock-tile[data-view="${view}"]`);

  it('shows only low and out-of-stock items after tapping "Need restocking", and all again on a second tap', async () => {
    api.getItems.mockResolvedValueOnce(mixed());
    const page = mountPage();
    await page.load();
    tile(page, 'restock').click();
    expect(shownIds(page)).toEqual([2, 3]);
    expect(tile(page, 'restock').getAttribute('aria-pressed')).toBe('true');
    tile(page, 'restock').click();
    expect(shownIds(page)).toEqual([1, 2, 3]);
    expect(tile(page, 'all').getAttribute('aria-pressed')).toBe('true');
  });

  it('shows only items with none left after tapping "Out of stock"', async () => {
    api.getItems.mockResolvedValueOnce(mixed());
    const page = mountPage();
    await page.load();
    tile(page, 'out').click();
    expect(shownIds(page)).toEqual([3]);
    tile(page, 'all').click();
    expect(shownIds(page)).toEqual([1, 2, 3]);
  });

  it('says so, with a way back to all items, when nothing matches the stock filter', async () => {
    api.getItems.mockResolvedValueOnce([item]);
    const page = mountPage();
    await page.load();
    tile(page, 'out').click();
    expect(page.querySelector('.empty-state').hidden).toBe(false);
    expect(page.querySelector('.empty-title').textContent).toBe('Nothing is out of stock');
    expect(page.querySelector('.empty-clear').textContent).toBe('Show all items');
    page.querySelector('.empty-clear').click();
    expect(shownIds(page)).toEqual([1]);
  });

  it('keeps the stock filter after coming back from another page', async () => {
    api.getItems.mockResolvedValueOnce(mixed());
    setListView({ stock: 'out' });
    const page = mountPage();
    await page.load();
    expect(shownIds(page)).toEqual([3]);
  });

  it('tints each card photo by category', async () => {
    api.getItems.mockResolvedValueOnce([item]);
    const page = mountPage();
    await page.load();
    expect(page.querySelector('.item-card-img').classList.contains('tone-syrup')).toBe(true);
  });

  it('keeps the search after coming back from another page', async () => {
    api.searchItems.mockResolvedValue([item]);
    setListView({ search: 'syrup', range: null });
    const page = mountPage();
    await page.load();
    expect(page.querySelector('ion-searchbar').value).toBe('syrup');
    expect(api.searchItems).toHaveBeenCalledWith('syrup');
  });

  it('keeps the date filter after coming back from another page', async () => {
    api.filterItems.mockResolvedValue([item]);
    setListView({ search: '', range: { start: '2026-12-01', end: '2026-12-05' } });
    const page = mountPage();
    await page.load();
    expect(api.filterItems).toHaveBeenCalledWith('2026-12-01', '2026-12-05');
    expect(page.querySelector('.active-filter').hidden).toBe(false);
  });
});

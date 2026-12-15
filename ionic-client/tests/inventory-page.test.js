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
    setListView({ search: '', range: null });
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
    expect(page.querySelector('.hero-out').classList.contains('has-out')).toBe(true);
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

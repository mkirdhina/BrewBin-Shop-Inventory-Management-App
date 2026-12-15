import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/ui/feedback.js', () => ({
  confirmDelete: vi.fn(async () => false),
  showToast: vi.fn(),
  showError: vi.fn(),
}));

const { confirmDelete } = await import('../src/ui/feedback.js');
const { setSelectedItem } = await import('../src/state.js');
await import('../src/pages/page-item-detail.js');

const item = {
  item_id: 1, item_name: 'Jasmine Green Tea', category: 'Tea', quantity: 24, unit: 'kg',
  unit_price: 45, date_received: '2026-11-20', image_url: 'images/items/jasmine-tea.svg',
};

describe('<page-item-detail>', () => {
  beforeEach(() => {
    confirmDelete.mockClear();
    setSelectedItem(item);
  });

  it('tints the photo by category', () => {
    const page = document.createElement('page-item-detail');
    document.body.append(page);
    expect(page.querySelector('.detail-img').classList.contains('tone-tea')).toBe(true);
  });

  it('asks before deleting when Delete is tapped', async () => {
    const page = document.createElement('page-item-detail');
    document.body.append(page);
    page.querySelector('.delete-button').click();
    await Promise.resolve();
    expect(confirmDelete).toHaveBeenCalledWith('Jasmine Green Tea');
  });

  it('opens only one confirmation when Delete is double-tapped', async () => {
    const page = document.createElement('page-item-detail');
    document.body.append(page);
    const button = page.querySelector('.delete-button');
    button.click();
    button.click();
    await Promise.resolve();
    expect(confirmDelete).toHaveBeenCalledTimes(1);
  });

  it('lets the user try again after cancelling', async () => {
    const page = document.createElement('page-item-detail');
    document.body.append(page);
    const button = page.querySelector('.delete-button');
    button.click();
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    button.click();
    await Promise.resolve();
    expect(confirmDelete).toHaveBeenCalledTimes(2);
  });

  it('does not ask to delete when the router removes the page from the screen', () => {
    const page = document.createElement('page-item-detail');
    document.body.append(page);
    page.remove(); // what ion-router-outlet does after navigating away
    expect(confirmDelete).not.toHaveBeenCalled();
    expect(page.isConnected).toBe(false);
  });
});

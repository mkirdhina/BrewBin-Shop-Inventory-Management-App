import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  login, logout, getItems, searchItems, filterItems, addItem, updateItem, deleteItem,
  onUnauthorized, ApiError, __mock,
} from '../src/api.js';

const DEMO = ['demo', 'brewbin2026'];

function itemForm(overrides = {}) {
  const fd = new FormData();
  const values = {
    item_name: 'Lychee Syrup 750ml', category: 'Syrups & Mixes', quantity: '7', unit: 'bottle',
    unit_price: '26.50', date_received: '2026-12-12', ...overrides,
  };
  for (const [k, v] of Object.entries(values)) fd.append(k, v);
  return fd;
}

beforeEach(() => {
  __mock.reset({ delay: 0 });
  onUnauthorized(null);
});

describe('login and logout', () => {
  it('rejects wrong credentials with 401 and a message', async () => {
    await expect(login('demo', 'wrong')).rejects.toMatchObject({ status: 401, message: 'Wrong username or password' });
  });
  it('does not fire the logged-out handler for a wrong password', async () => {
    const spy = vi.fn();
    onUnauthorized(spy);
    await login('demo', 'wrong').catch(() => {});
    expect(spy).not.toHaveBeenCalled();
  });
  it('accepts the demo credentials', async () => {
    await expect(login(...DEMO)).resolves.toEqual({ username: 'demo' });
  });
  it('blocks inventory calls after logout', async () => {
    await login(...DEMO);
    await logout();
    await expect(getItems()).rejects.toBeInstanceOf(ApiError);
  });
});

describe('inventory reads', () => {
  beforeEach(() => login(...DEMO));

  it('lists at least 12 sample items across all four categories', async () => {
    const items = await getItems();
    expect(items.length).toBeGreaterThanOrEqual(12);
    expect(new Set(items.map((i) => i.category))).toEqual(
      new Set(['Tea', 'Coffee', 'Syrups & Mixes', 'Cups & Packaging']),
    );
  });
  it('includes low and out-of-stock samples', async () => {
    const items = await getItems();
    expect(items.filter((i) => i.quantity >= 1 && i.quantity <= 10).length).toBeGreaterThanOrEqual(2);
    expect(items.some((i) => i.quantity === 0)).toBe(true);
  });
  it('returns copies, so editing a result does not change stored data', async () => {
    const [first] = await getItems();
    first.item_name = 'changed';
    expect((await getItems())[0].item_name).not.toBe('changed');
  });
  it('searches names containing the term, ignoring case', async () => {
    const result = await searchItems('TEA');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((i) => /tea/i.test(i.item_name))).toBe(true);
  });
  it('matches in the middle of a name', async () => {
    const result = await searchItems('syrup');
    expect(result.some((i) => i.item_name === 'Caramel Syrup 750ml')).toBe(true);
  });
  it('returns an empty list when nothing matches', async () => {
    expect(await searchItems('zzz')).toEqual([]);
  });
  it('filters by received date, inclusive of both ends', async () => {
    const result = await filterItems('2026-12-01', '2026-12-05');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((i) => i.date_received >= '2026-12-01' && i.date_received <= '2026-12-05')).toBe(true);
    expect(result.some((i) => i.date_received === '2026-12-01')).toBe(true);
    expect(result.some((i) => i.date_received === '2026-12-05')).toBe(true);
  });
});

describe('inventory changes', () => {
  beforeEach(() => login(...DEMO));

  it('adds an item with a new id and an image url', async () => {
    const before = (await getItems()).length;
    const added = await addItem(itemForm());
    expect(added.item_id).toBeTruthy();
    expect(added.quantity).toBe(7);
    expect(added.image_url).toBeTruthy();
    expect((await getItems()).length).toBe(before + 1);
  });
  it('updates fields and keeps the old image when none is sent', async () => {
    const [first] = await getItems();
    const updated = await updateItem(first.item_id, itemForm({ item_name: 'Renamed', quantity: '3' }));
    expect(updated.item_name).toBe('Renamed');
    expect(updated.quantity).toBe(3);
    expect(updated.image_url).toBe(first.image_url);
  });
  it('deletes an item', async () => {
    const id = (await getItems())[0].item_id;
    await deleteItem(id);
    expect((await getItems()).some((i) => i.item_id === id)).toBe(false);
  });
  it('rejects changes to an item that no longer exists', async () => {
    await expect(deleteItem(99999)).rejects.toMatchObject({ status: 404 });
  });
});

describe('failures', () => {
  beforeEach(() => login(...DEMO));

  it('rejects with 401 and calls the logged-out handler when the session expires', async () => {
    const spy = vi.fn();
    onUnauthorized(spy);
    __mock.expireSession();
    await expect(getItems()).rejects.toMatchObject({ status: 401 });
    expect(spy).toHaveBeenCalledTimes(1);
  });
  it('rejects a server error with a readable message, once', async () => {
    __mock.failNext(500);
    await expect(getItems()).rejects.toMatchObject({ status: 500 });
    await expect(getItems()).resolves.toBeInstanceOf(Array);
  });
  it('reports a network failure as status 0', async () => {
    __mock.failNext(0);
    const err = await getItems().catch((e) => e);
    expect(err.status).toBe(0);
    expect(err.message).toMatch(/internet/i);
  });
});

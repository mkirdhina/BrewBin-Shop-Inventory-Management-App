// Every backend call in BrewBin goes through this file.
//
// Member 1 built these as MOCKS so the whole UI works without a backend.
// Member 3: replace each mock body with a real fetch() to API_BASE_URL + the
// endpoint named in its TODO, keep the same function names and return shapes,
// and use fetch(..., { credentials: 'include' }) so the PHP session cookie is sent.
//
// Contract (agree with Member 2):
//   Response JSON: { "success": bool, "message": string, "data": ... }
//   Not logged in: HTTP 401  ->  throw ApiError(message, 401)
//   Item: { item_id, item_name, category, quantity, unit, unit_price,
//           date_received (YYYY-MM-DD), image_path, image_url }

import { MOCK } from './config.js';
import { SAMPLE_ITEMS, PLACEHOLDER_IMAGE } from './mock-data.js';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = no network, 401 = logged out, 404, 500 ...
  }
}

const MESSAGES = {
  0: 'No internet connection. Check your network and try again.',
  401: 'Your session has ended. Please log in again.',
  404: 'That item no longer exists. Refresh the list.',
  500: 'Something went wrong on the server. Please try again.',
};

let unauthorizedHandler = null;

/** Register what to do when any inventory call finds the user logged out. */
export function onUnauthorized(callback) {
  unauthorizedHandler = callback;
}

function apiError(status, message) {
  const err = new ApiError(message ?? MESSAGES[status] ?? MESSAGES[500], status);
  if (status === 401) unauthorizedHandler?.(err);
  return err;
}

// ---------------------------------------------------------------------------
// Mock backend state (in memory, resets on page reload)
// ---------------------------------------------------------------------------
// Mock only; real accounts live in MySQL (PHP: password_hash / password_verify).
const DEMO_USER = { full_name: 'Demo Staff', username: 'demo', email: 'demo@brewbin.test', password: 'brewbin2026' };

const state = { items: [], users: [], loggedIn: false, nextId: 1, delay: 400, failNextStatus: null };

function reset({ delay = 400 } = {}) {
  state.items = structuredClone(SAMPLE_ITEMS);
  state.users = [{ ...DEMO_USER }];
  state.nextId = Math.max(...state.items.map((i) => i.item_id)) + 1;
  state.loggedIn = false;
  state.delay = delay;
  state.failNextStatus = null;
}
reset();

/** Test and demo hooks. From the browser console: __brewbinMock.failNext(500) */
export const __mock = {
  reset,
  failNext(status) { state.failNextStatus = status; },
  expireSession() { state.loggedIn = false; },
};
if (typeof window !== 'undefined') window.__brewbinMock = __mock;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const copy = (value) => structuredClone(value);

async function mockCall(handler, { requiresLogin = true } = {}) {
  if (!MOCK) throw new ApiError('Backend not connected yet (Member 3: replace the mock in api.js).', 0);
  await wait(state.delay);
  if (state.failNextStatus !== null) {
    const status = state.failNextStatus;
    state.failNextStatus = null;
    throw apiError(status);
  }
  if (requiresLogin && !state.loggedIn) throw apiError(401);
  return handler();
}

const sameText = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const findUser = (username) => state.users.find((u) => sameText(u.username, username));

function findIndex(id) {
  const index = state.items.findIndex((i) => i.item_id === Number(id));
  if (index === -1) throw apiError(404);
  return index;
}

function fieldsFrom(formData) {
  const get = (k) => String(formData.get(k) ?? '').trim();
  return {
    item_name: get('item_name'),
    category: get('category'),
    quantity: Number(get('quantity')),
    unit: get('unit'),
    unit_price: Number(get('unit_price')),
    date_received: get('date_received'),
  };
}

function imageFrom(formData) {
  const file = formData.get('image');
  if (!file || typeof file === 'string' || file.size === 0) return null;
  const name = `item-${Date.now()}.jpg`;
  const url = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : PLACEHOLDER_IMAGE;
  return { image_path: `uploads/${name}`, image_url: url };
}

// ---------------------------------------------------------------------------
// Public API used by the pages
// ---------------------------------------------------------------------------

export async function login(username, password) {
  // TODO Member 3: real fetch POST API_BASE_URL + 'login.php' (form fields: username, password)
  return mockCall(() => {
    const user = findUser(username);
    if (!user || user.password !== password) {
      // 401 here means "wrong details", not "session ended", so no redirect handler.
      throw new ApiError('Wrong username or password', 401);
    }
    state.loggedIn = true;
    return { username: user.username };
  }, { requiresLogin: false });
}

export async function register({ full_name, username, email, password }) {
  // TODO Member 3: real fetch POST API_BASE_URL + 'register.php'
  // (form fields: full_name, username, email, password; 409 if the username is taken)
  return mockCall(() => {
    if (findUser(username)) throw new ApiError('That username is already taken', 409);
    state.users.push({ full_name: full_name.trim(), username: username.trim(), email: email.trim(), password });
    return { username: username.trim() };
  }, { requiresLogin: false });
}

export async function resetPassword({ username, email, password }) {
  // TODO Member 3: real fetch POST API_BASE_URL + 'reset_password.php'
  // (form fields: username, email, new_password; 404 if they don't match one account)
  return mockCall(() => {
    const user = findUser(username);
    if (!user || !sameText(user.email, email)) throw new ApiError("Username and email don't match any account", 404);
    user.password = password;
  }, { requiresLogin: false });
}

export async function logout() {
  // TODO Member 3: real fetch POST API_BASE_URL + 'logout.php'
  return mockCall(() => {
    state.loggedIn = false;
  }, { requiresLogin: false });
}

export async function getItems() {
  // TODO Member 3: real fetch GET API_BASE_URL + 'get_items.php'
  return mockCall(() => copy(state.items));
}

export async function searchItems(term) {
  // TODO Member 3: real fetch GET API_BASE_URL + 'search_items.php?q=' + encodeURIComponent(term)
  // (PHP: WHERE item_name LIKE CONCAT('%', ?, '%') with a prepared statement)
  return mockCall(() => {
    const needle = String(term).toLowerCase();
    return copy(state.items.filter((i) => i.item_name.toLowerCase().includes(needle)));
  });
}

export async function filterItems(start, end) {
  // TODO Member 3: real fetch GET API_BASE_URL + 'filter_items.php?start=YYYY-MM-DD&end=YYYY-MM-DD'
  // (PHP: WHERE date_received BETWEEN ? AND ?)
  return mockCall(() => copy(state.items.filter((i) => i.date_received >= start && i.date_received <= end)));
}

export async function addItem(formData) {
  // TODO Member 3: real fetch POST API_BASE_URL + 'add_item.php' (multipart FormData, file field 'image')
  return mockCall(() => {
    const item = {
      item_id: state.nextId++,
      ...fieldsFrom(formData),
      image_path: 'uploads/placeholder.svg',
      image_url: PLACEHOLDER_IMAGE,
      ...imageFrom(formData),
    };
    state.items.unshift(item);
    return copy(item);
  });
}

export async function updateItem(id, formData) {
  // TODO Member 3: real fetch POST API_BASE_URL + 'update_item.php' (multipart FormData incl. item_id; 'image' optional)
  return mockCall(() => {
    const index = findIndex(id);
    const updated = { ...state.items[index], ...fieldsFrom(formData), ...imageFrom(formData) };
    state.items[index] = updated;
    return copy(updated);
  });
}

export async function deleteItem(id) {
  // TODO Member 3: real fetch POST API_BASE_URL + 'delete_item.php' (form field: item_id)
  return mockCall(() => {
    state.items.splice(findIndex(id), 1);
  });
}

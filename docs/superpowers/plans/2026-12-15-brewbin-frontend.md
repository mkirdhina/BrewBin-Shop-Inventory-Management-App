# BrewBin Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the BrewBin Ionic client (all screens, feedback states, mock data layer) so it can be demoed and screenshotted before the PHP backend exists, then handed to Member 3 for real `fetch()` wiring and the APK.

**Architecture:** Vite app using `@ionic/core` web components and plain JavaScript custom elements as pages, routed by `<ion-router>`. Pure logic (stock levels, validation, image sizing) lives in small modules with Vitest unit tests. Every backend call goes through `src/api.js`, which in `MOCK` mode works on in-memory data from `src/mock-data.js`.

**Tech Stack:** Node 24, Vite, `@ionic/core` 8, `ionicons`, Vitest + jsdom. No TypeScript, no framework.

**Spec:** `docs/2026-12-15-brewbin-frontend-design.md`

## Global Constraints

- Ionic, HTML, CSS, JavaScript only. No TypeScript, no Angular/React/Vue.
- Palette: tea-green primary, coffee-brown secondary, warm cream background, set via `--ion-color-*` in `src/theme/variables.css`.
- Stock badge: quantity > 10 → green "In stock"; 1–10 → orange "Low"; 0 → red "Out of stock". Badge text is quantity + unit, e.g. "12 kg".
- Fields: `item_id`, `item_name`, `category`, `quantity`, `unit`, `unit_price`, `date_received` (`YYYY-MM-DD`), `image_path`, plus `image_url` in responses.
- Categories: Tea, Coffee, Syrups & Mixes, Cups & Packaging. Units: kg, g, box, bottle, pack, pcs.
- Prices shown as `RM 45.00`.
- Search and date filter are exclusive: applying one clears the other.
- Date-range message, exact copy: "End date must be on or after start date".
- Delete confirm, exact copy: "Delete {item_name}?" with buttons "Cancel" / "Delete".
- Save success toast: "Item saved". Empty list: "No items found".
- Photo: `<input type="file" accept="image/*">`, resized to ≤ 1024 px long side, JPEG quality 0.8, before upload.
- Member 1 writes mocks only; each `api.js` function carries `// TODO Member 3: real fetch`.
- Mock demo credentials (mock only; real ones live on the PHP server): `demo` / `brewbin2026`.
- Work lives in `ionic-client/`. UI complete by 16 Dec 2026.

## Review Focus

1. Search term that is only spaces → treated as empty, full list shown (not a search for "   ").
2. Double-tapping Save or Log in → one request only; button disabled while busy.
3. Picking a non-image file → "Please choose an image file", nothing uploaded.
4. A non-401 failure (network down, server 500) → error toast, list keeps last data, never a blank screen.
5. Date filter with only one date chosen → "Choose both dates", nothing sent.

---

### Task 1: Project scaffold, theme and router shell

**Files:**
- Create: `ionic-client/package.json`, `ionic-client/vite.config.js`, `ionic-client/index.html`, `ionic-client/src/main.js`, `ionic-client/src/config.js`, `ionic-client/src/theme/variables.css`, `ionic-client/src/theme/app.css`, `ionic-client/.gitignore`

**Interfaces:**
- Produces: routes `#/login` → `<page-login>`, `#/inventory` → `<page-inventory>`, `#/item` → `<page-item-detail>`, `#/item/new` → `<page-item-form>`, `#/item/edit` → `<page-item-form mode="edit">`; default redirect `/` → `/login`. `config.js` exports `API_BASE_URL` (string, placeholder `https://example.com/brewbin/api/`) and `MOCK` (`true`).

- [ ] **Step 1:** `git init` at the session root; create `ionic-client/` with `npm create vite@latest . -- --template vanilla`, then `npm i @ionic/core ionicons` and `npm i -D vitest jsdom`. Add script `"test": "vitest run"`. Vitest environment `jsdom` in `vite.config.js`.
- [ ] **Step 2:** In `main.js`: import `@ionic/core/css/ionic.bundle.css`, the theme files, call `defineCustomElements()` from `@ionic/core/loader` and `initialize()` from `@ionic/core`. `index.html` body: `<ion-app>` containing `<ion-router>` with the routes above and `<ion-router-outlet>`. Register placeholder custom elements for the four pages, each rendering an `<ion-header>` with its name.
- [ ] **Step 3:** Theme: tea-green primary (e.g. `#5B8C51`), coffee-brown secondary (e.g. `#6F4E37`), cream background (e.g. `#FBF6EE`), plus full Ionic color variants (`-rgb`, `-contrast`, `-shade`, `-tint`).
- [ ] **Step 4:** Run `npm run dev`, open in the browser pane at a 375×812 viewport. Expected: `/` lands on Login placeholder with green header; `#/inventory` shows Inventory placeholder; no console errors.
- [ ] **Step 5:** Commit: `chore: scaffold BrewBin Ionic client with theme and routes`.

### Task 2: Pure logic — stock level, validation, image sizing

**Files:**
- Create: `ionic-client/src/lib/stock.js`, `ionic-client/src/lib/validate.js`, `ionic-client/src/lib/image.js`, `ionic-client/src/lib/format.js`
- Test: `ionic-client/tests/stock.test.js`, `ionic-client/tests/validate.test.js`, `ionic-client/tests/image.test.js`

**Interfaces:**
- Produces:
  - `stockLevel(quantity: number) -> 'ok' | 'low' | 'out'`; `stockColor(level) -> 'success' | 'warning' | 'danger'`; `stockText(level) -> 'In stock' | 'Low' | 'Out of stock'`
  - `formatPrice(n: number|string) -> 'RM 45.00'`
  - `validateLogin({username, password}) -> {valid: boolean, errors: {username?, password?}}`
  - `validateItem(values, {requireImage: boolean}) -> {valid, errors: {item_name?, category?, quantity?, unit?, unit_price?, date_received?, image?}}`
  - `validateDateRange(start: string, end: string) -> {valid: boolean, message?: string}`
  - `normalizeSearch(term: string) -> string` (trimmed)
  - `fitWithin(width, height, max=1024) -> {width, height}`; `resizeImage(file: File) -> Promise<Blob>` (canvas, `image/jpeg`, 0.8)

- [ ] **Step 1: Write failing tests**

```js
// stock.test.js
expect(stockLevel(11)).toBe('ok'); expect(stockLevel(10)).toBe('low');
expect(stockLevel(1)).toBe('low'); expect(stockLevel(0)).toBe('out');
expect(formatPrice(45)).toBe('RM 45.00'); expect(formatPrice('3.5')).toBe('RM 3.50');
// validate.test.js
expect(validateLogin({username:'', password:'x'}).errors.username).toBeTruthy();
const good = {item_name:'Matcha', category:'Tea', quantity:'5', unit:'kg', unit_price:'120', date_received:'2026-12-10'};
expect(validateItem(good, {requireImage:false}).valid).toBe(true);
expect(validateItem({...good, quantity:'12.5'}, {requireImage:false}).errors.quantity).toBeTruthy();
expect(validateItem({...good, quantity:'-1'}, {requireImage:false}).errors.quantity).toBeTruthy();
expect(validateItem({...good, unit_price:'abc'}, {requireImage:false}).errors.unit_price).toBeTruthy();
expect(validateItem(good, {requireImage:true}).errors.image).toBeTruthy();
expect(validateItem({...good, image:{type:'application/pdf'}}, {requireImage:true}).errors.image).toBe('Please choose an image file');
expect(validateDateRange('2026-12-10','2026-12-01')).toEqual({valid:false, message:'End date must be on or after start date'});
expect(validateDateRange('2026-12-10','2026-12-10').valid).toBe(true);
expect(validateDateRange('2026-12-10','')).toEqual({valid:false, message:'Choose both dates'});
expect(normalizeSearch('   ')).toBe('');
// image.test.js
expect(fitWithin(4000,3000)).toEqual({width:1024, height:768});
expect(fitWithin(3000,4000)).toEqual({width:768, height:1024});
expect(fitWithin(800,600)).toEqual({width:800, height:600});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, modules not found.
- [ ] **Step 3:** Implement the functions above. `resizeImage` uses `createImageBitmap` + `<canvas>.toBlob` (not unit-tested; checked in Task 7).
- [ ] **Step 4:** Run `npm test`. Expected: all PASS.
- [ ] **Step 5:** Commit: `feat: add stock, validation and image sizing helpers`.

### Task 3: Mock data and `api.js`

**Files:**
- Create: `ionic-client/src/api.js`, `ionic-client/src/mock-data.js`, `ionic-client/public/images/placeholder.png`
- Test: `ionic-client/tests/api.test.js`

**Interfaces:**
- Consumes: `MOCK` from `config.js`.
- Produces (all `async`, all throw `ApiError` on failure):
  - `class ApiError extends Error { status: number }` — `status 401` means logged out
  - `login(username, password) -> {username}`; `logout() -> void`
  - `getItems() -> Item[]`; `searchItems(term) -> Item[]`; `filterItems(start, end) -> Item[]`
  - `addItem(formData: FormData) -> Item`; `updateItem(id, formData: FormData) -> Item`; `deleteItem(id) -> void`
  - `onUnauthorized(callback)` — registers the handler `api.js` calls on any 401
  - `Item = {item_id, item_name, category, quantity, unit, unit_price, date_received, image_path, image_url}`
  - Test hooks: `__mock.reset()`, `__mock.failNext(status)` (makes the next call throw `ApiError(status)`), `__mock.expireSession()`

- [ ] **Step 1: Write failing tests**

```js
beforeEach(() => __mock.reset());
await expect(login('demo','wrong')).rejects.toMatchObject({status:401});
await login('demo','brewbin2026');
expect((await getItems()).length).toBeGreaterThanOrEqual(12);
expect((await searchItems('tea')).every(i => /tea/i.test(i.item_name))).toBe(true);
expect(await searchItems('zzz')).toEqual([]);
const r = await filterItems('2026-12-01','2026-12-05');
expect(r.every(i => i.date_received >= '2026-12-01' && i.date_received <= '2026-12-05')).toBe(true);
// inclusive: an item dated exactly 2026-12-01 is in the result
const id = (await getItems())[0].item_id; await deleteItem(id);
expect((await getItems()).some(i => i.item_id === id)).toBe(false);
// session: logged-out calls reject with 401 and fire onUnauthorized
const spy = vi.fn(); onUnauthorized(spy); __mock.expireSession();
await expect(getItems()).rejects.toMatchObject({status:401}); expect(spy).toHaveBeenCalled();
// non-401 failure
__mock.failNext(500); await expect(getItems()).rejects.toMatchObject({status:500});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Mock data: 12–15 BrewBin items across all four categories, dates spread over Nov–Dec 2026, at least two with quantity 1–10 and one with 0, `image_url` pointing to `/images/<file>` (placeholder until Task 8). Every call waits ~400 ms. `addItem`/`updateItem` read fields from `FormData`; an uploaded `image` Blob becomes an object URL. Each exported function body starts with `// TODO Member 3: real fetch to API_BASE_URL + '<endpoint>.php'` naming its endpoint from spec section 9.
- [ ] **Step 4:** Run `npm test`. Expected: all PASS.
- [ ] **Step 5:** Commit: `feat: add api module with mock BrewBin data`.

### Task 4: Shared UI — feedback, item card, stock badge; Login page and logout

**Files:**
- Create: `ionic-client/src/ui/feedback.js`, `ionic-client/src/components/stock-badge.js`, `ionic-client/src/components/item-card.js`, `ionic-client/src/pages/page-login.js`, `ionic-client/src/state.js`
- Modify: `ionic-client/src/main.js` (register components, wire `onUnauthorized`)

**Interfaces:**
- Consumes: `stockLevel/stockColor/stockText`, `formatPrice`, `validateLogin`, `login`, `logout`, `onUnauthorized`.
- Produces:
  - `showToast(message, color='success')`, `showError(err)` (danger toast with `err.message`), `confirmDelete(itemName) -> Promise<boolean>`
  - `<stock-badge quantity unit>`; `<item-card>` with property `.item` dispatching `item-select` (`detail: item`)
  - `state.js`: `setSelectedItem(item)`, `getSelectedItem() -> Item | null`
  - `goTo(path)` in `state.js` (wraps `document.querySelector('ion-router').push`)

- [ ] **Step 1:** Login page per spec 6.1: logo, "Tea & Coffee Supply", labelled `ion-input`s, Log in button. Inline errors from `validateLogin`; button disabled + `ion-spinner` while the request runs; wrong credentials → red text "Wrong username or password"; success → `goTo('/inventory')`.
- [ ] **Step 2:** `onUnauthorized` handler in `main.js`: toast "Session ended, please log in again", `goTo('/login')`.
- [ ] **Step 3:** Verify in browser pane (375×812): empty submit shows hints, no request; `demo`/`wrong` shows red message; fast double-tap on Log in triggers one `login` call (log in console); `demo`/`brewbin2026` reaches Inventory placeholder.
- [ ] **Step 4:** Commit: `feat: add login page, feedback helpers and item card`.

### Task 5: Inventory page with search

**Files:**
- Create: `ionic-client/src/pages/page-inventory.js`

**Interfaces:**
- Consumes: `getItems`, `searchItems`, `normalizeSearch`, `<item-card>`, `showError`, `logout`, `setSelectedItem`, `goTo`.
- Produces: page method `applyDateFilter(start, end)` and `clearDateFilter()` used by Task 6.

- [ ] **Step 1:** Build per spec 6.2: header "BrewBin" + Logout button; `ion-searchbar` (debounce 400); list of `<item-card>`s; 4 skeleton cards while loading (`ion-skeleton-text`); `ion-refresher`; empty state "No items found" plus "Clear search" when a search is active; `ion-fab` `+` → `#/item/new`; card tap → `setSelectedItem`, `goTo('/item')`. Reload list on `ionViewWillEnter`-equivalent (`ionRouteDidChange` to `/inventory`).
- [ ] **Step 2:** Search: `normalizeSearch(term)`; empty → `getItems()`, else `searchItems`. On non-401 error: `showError`, keep the current list.
- [ ] **Step 3:** Logout: `await logout()`, `goTo('/login')`.
- [ ] **Step 4:** Verify in browser pane: list shows photos, names, prices, colored badges; "tea" filters; "   " shows full list; "zzz" shows empty state; `__mock.failNext(500)` from console then pull-to-refresh → error toast, list still shown; Logout returns to Login.
- [ ] **Step 5:** Commit: `feat: add inventory list with search`.

### Task 6: Date-range filter sheet

**Files:**
- Create: `ionic-client/src/components/date-filter-sheet.js`
- Modify: `ionic-client/src/pages/page-inventory.js`

**Interfaces:**
- Consumes: `validateDateRange`, `filterItems`, `applyDateFilter`/`clearDateFilter`.
- Produces: `openDateFilter() -> Promise<{start, end} | null>` (bottom-sheet `ion-modal`, breakpoints `[0, 0.6]`).

- [ ] **Step 1:** Sheet: two labelled `ion-datetime-button`s (date only), Apply, Clear. Invalid → show `validateDateRange` message inside the sheet, stay open, nothing sent.
- [ ] **Step 2:** Inventory: applying a range clears the searchbar and shows a chip "1 Dec – 5 Dec ✕"; tapping ✕ clears it and reloads all; typing in the searchbar removes the chip. Empty result shows "No items found" plus "Clear filter".
- [ ] **Step 3:** Verify: end before start → exact message; one date only → "Choose both dates"; valid range → only matching items, inclusive of both ends; search and filter never active together.
- [ ] **Step 4:** Commit: `feat: add date-range filter sheet`.

### Task 7: Item detail and delete

**Files:**
- Create: `ionic-client/src/pages/page-item-detail.js`

**Interfaces:**
- Consumes: `getSelectedItem`, `deleteItem`, `confirmDelete`, `showToast`, `showError`, `goTo`.

- [ ] **Step 1:** Per spec 6.3: back button, large photo, all fields (price via `formatPrice`, badge), Edit (`goTo('/item/edit')`) and Delete. No selected item (e.g. page reload) → `goTo('/inventory')`.
- [ ] **Step 2:** Delete: `confirmDelete(item_name)`; Cancel does nothing; Delete → `deleteItem`, toast "Item deleted", back to list.
- [ ] **Step 3:** Verify in browser pane; commit: `feat: add item detail with delete confirmation`.

### Task 8: Add / Edit form with photo

**Files:**
- Create: `ionic-client/src/pages/page-item-form.js`, `ionic-client/public/images/*.jpg` (sample photos for mock items)
- Modify: `ionic-client/src/mock-data.js` (point `image_url`s at real sample photos)

**Interfaces:**
- Consumes: `validateItem`, `resizeImage`, `addItem`, `updateItem`, `getSelectedItem`, `showToast`, `showError`, `goTo`.

- [ ] **Step 1:** Per spec 6.4: photo preview + "Choose photo"/"Replace photo" (hidden `<input type="file" accept="image/*">`), labelled inputs, `ion-select` for Category and Unit, date input. Edit mode pre-fills from `getSelectedItem()` and shows current photo.
- [ ] **Step 2:** On Save: `validateItem` (`requireImage` true for Add, false for Edit) → inline red hints; if valid, `resizeImage` the picked file, build `FormData` (field names from Global Constraints, file field `image`), call add/update. Button disabled + spinner while saving. Success → toast "Item saved", `goTo('/inventory')`.
- [ ] **Step 3:** Add 12–15 small sample photos (≤ 200 KB each, free-licence or own photos) under `public/images/`, named after the items.
- [ ] **Step 4:** Verify: Add with no photo → image hint; pick a PDF → "Please choose an image file"; pick a large phone photo → console shows resized Blob ≤ 1024 px; save → toast and new item in list; Edit → replace photo, save, list shows new photo; double-tap Save → one item added.
- [ ] **Step 5:** Commit: `feat: add item form with photo upload and replace`.

### Task 9: Screenshots and handover

**Files:**
- Create: `ionic-client/README.md`, `screenshots/member1/*.png`

- [ ] **Step 1:** README: how to run (`npm install`, `npm run dev`, `npm test`, `npm run build` → `dist/`), where `API_BASE_URL` and `MOCK` live, the `api.js` contract table (spec section 9), the mock credentials, and the cookie risk (spec section 10) for Members 2 and 3.
- [ ] **Step 2:** Labelled screenshots at 375×812: login (empty error, wrong password), inventory list, loading skeletons, search "tea", search empty result, date filter error, date filter result, detail, delete confirm, add form with errors, add success toast, edit with replaced photo.
- [ ] **Step 3:** Run `npm test` and `npm run build`. Expected: tests PASS, build succeeds with no errors.
- [ ] **Step 4:** Commit: `docs: add frontend README and screenshots`.

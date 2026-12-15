# BrewBin — Ionic client

Mobile inventory app for **BrewBin**, a tea and coffee supplier.
Built with Ionic web components, HTML, CSS and plain JavaScript (Vite + `@ionic/core`).
Frontend by Member 1. STTGK3013 Assignment 3.

## Run it

Needs Node.js 20 or newer.

```bash
npm install        # once
npm run dev        # http://localhost:5173 (open DevTools, phone view)
npm test           # unit tests (Vitest)
npm run build      # production files in dist/ (for Capacitor / APK)
```

The app starts in **mock mode**: it uses sample data in memory, so every screen works without the PHP backend.

Mock login (mock only; the real demo login lives in PHP): **demo / brewbin2026**

Demo helpers in the browser console (mock mode only):

```js
__brewbinMock.failNext(500)     // next request fails like a server error
__brewbinMock.failNext(0)       // next request fails like no internet
__brewbinMock.expireSession()   // next inventory request gets 401 -> back to Login
```

## Screens

| Screen | Route | What it covers |
|---|---|---|
| Login | `#/login` | fixed demo credentials, empty/wrong input messages, spinner |
| Inventory | `#/inventory` | list with photo, name, price, stock badge; wildcard search; date-range filter; pull to refresh; loading skeletons; empty state; Logout |
| Item details | `#/item` | all fields, Edit, Delete with confirmation |
| Add / Edit item | `#/item/new`, `#/item/edit` | labelled form, validation, photo pick/replace (resized to ≤ 1024 px JPEG before upload) |

Stock badge: more than 10 → green "In stock"; 1–10 → orange "Low"; 0 → red "Out of stock".
Search and date filter work one at a time: using one clears the other.

## Files

```
src/
  config.js          API_BASE_URL and MOCK  <- Member 3 edits these
  api.js             every backend call (mocks now)  <- Member 3 replaces mock bodies with fetch()
  mock-data.js       15 sample items (Member 2 can reuse for the .sql sample data)
  main.js, ionic.js  app start, Ionic components, 401 -> Login
  state.js           selected item, navigation
  lib/               tested logic: stock levels, validation, image resize, formatting, form body
  components/        item-card, stock-badge, date-filter-sheet
  pages/             login, inventory, item-detail, item-form
  ui/feedback.js     toasts, delete confirmation
  theme/             BrewBin colours and styles
public/images/       logo and sample item images
tests/               Vitest unit tests
```

## For Member 2 (PHP + MySQL)

Fields the app sends and expects:

| Field | MySQL type | Notes |
|---|---|---|
| `item_id` | INT AUTO_INCREMENT PK | |
| `item_name` | VARCHAR(100) | search target |
| `category` | VARCHAR(50) | Tea, Coffee, Syrups & Mixes, Cups & Packaging |
| `quantity` | INT | 0 or more |
| `unit` | VARCHAR(20) | kg, g, box, bottle, pack, pcs |
| `unit_price` | DECIMAL(10,2) | RM |
| `date_received` | DATE | `YYYY-MM-DD` |
| `image_path` | VARCHAR(255) | e.g. `uploads/item-123.jpg` |

Every response also needs `image_url`: a full URL the phone can load (for example `https://your-host/brewbin/uploads/item-123.jpg`).

Response shape: `{ "success": true|false, "message": "...", "data": ... }`.
A request without a valid session must return **HTTP 401**.
Photos arrive as JPEG, ≤ 1024 px, usually well under 1 MB, in the multipart field `image`.

## For Member 3 (integration, APK)

1. In `src/config.js` set `API_BASE_URL` to the public backend folder (ending in `/`) and `MOCK = false`.
2. In `src/api.js`, replace each mock body with `fetch()`. Each function has a `// TODO Member 3` line naming its endpoint. Keep the names and return values the same, so no page needs to change.

| Function | Endpoint | Sends | Returns |
|---|---|---|---|
| `login(username, password)` | `POST login.php` | form fields | `{ username }` |
| `logout()` | `POST logout.php` | – | – |
| `getItems()` | `GET get_items.php` | – | `Item[]` |
| `searchItems(term)` | `GET search_items.php?q=` | term | `Item[]` |
| `filterItems(start, end)` | `GET filter_items.php?start=&end=` | `YYYY-MM-DD` | `Item[]` |
| `addItem(formData)` | `POST add_item.php` | multipart, `image` file | `Item` |
| `updateItem(id, formData)` | `POST update_item.php` | multipart incl. `item_id`, `image` optional | `Item` |
| `deleteItem(id)` | `POST delete_item.php` | `item_id` | – |

On failure, throw `new ApiError(message, status)`: 401 sends the user back to Login, 0 = no internet, anything else shows a red toast.

3. **Session cookie warning.** The APK runs on origin `https://localhost` and the backend is on another site, so the PHP session cookie is cross-site. If it is not handled, login "works" and the next call returns 401. Pick one fix:
   - Enable native HTTP in `capacitor.config.json`: `"plugins": { "CapacitorHttp": { "enabled": true } }`. Simplest.
   - Or use `fetch(url, { credentials: 'include' })`, and PHP sends `Access-Control-Allow-Origin: https://localhost`, `Access-Control-Allow-Credentials: true`, and the session cookie with `SameSite=None; Secure` over HTTPS.
4. Build: `npm run build`, then Capacitor with `webDir: "dist"`, then `npx cap add android` and `npx cap sync`.

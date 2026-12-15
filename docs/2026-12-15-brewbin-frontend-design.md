# BrewBin — Frontend Design (Member 1)

STTGK3013 Mobile Web Programming, Assignment 3. Due Sunday 20 December 2026, 12:22 PM (MYT).

## 1. Intent

BrewBin is a mobile inventory app for a **tea and coffee supplier** that sells in bulk to businesses (cafés, bubble tea shops, restaurants). Shop or warehouse staff use it on a phone to see stock, add and edit items, find items by name, and list items received between two dates. The supplier starts with tea and expands into coffee and other drink supplies; the category list carries that story.

This document covers **Member 1's scope: the Ionic client** (project setup, every screen, navigation, feedback states, mobile layout). The group split is:

- Member 1 — Frontend (this doc)
- Member 2 — PHP + MySQL backend, sessions, CRUD/search/filter endpoints, image upload
- Member 3 — Wiring `fetch()` to PHP, deployment to a public host, APK build, phone testing

Success: the lecturer installs the APK, logs in with demo credentials, and can do every required operation on a phone, with images, names and stock levels easy to read, and clear feedback at each step.

## 2. Goals, non-goals, anti-goals

**Goals**
- Every operation the brief requires has a screen: login, list, detail, add, edit (with image replace), delete (with confirmation), wildcard search, date-range filter, logout.
- Feedback for loading, success, invalid input, and empty results on every screen where they can occur.
- A warm, distinctive tea-and-coffee look, not a stock Ionic demo.
- The UI is buildable and demoable before the backend exists (mock data), so Member 1 is never blocked on Member 2.

**Non-goals**
- User accounts, registration, roles (brief requires fixed demo credentials only).
- Orders, customers, sales, invoices.
- Offline editing or local caching of inventory.
- iOS build.

**Anti-goals (would be a failure even if it "works")**
- Using TypeScript or a framework (Angular/React/Vue): the brief says Ionic, HTML, CSS, JavaScript.
- Stock levels shown as plain text that is hard to scan on a phone.
- Silent failures: a request fails and the user sees nothing.

## 3. Constraints

- Ionic UI components, HTML, CSS, JavaScript. Data via JavaScript `fetch()` to PHP endpoints returning JSON.
- Login state is a **PHP session** (cookie). Every inventory endpoint checks it.
- APK must talk to a **public** backend URL over the internet.
- Five days to deadline; three people working in parallel on separate branches (`frontend`, `backend`, `integration-deployment`).

## 4. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Ionic from CDN `<script>` + plain HTML/JS, no build | Simplest, but APK loads Ionic from the internet at startup (blank screen on bad network), and Capacitor needs a proper web folder anyway. |
| **B** | **Vite + `@ionic/core` (npm) + plain JS; Capacitor for APK** | **Chosen.** Same plain HTML/CSS/JS, Ionic bundled into the app, clean `npx cap add android` path for Member 3. Needs Node.js and one `npm run build`. |
| C | `ionic start` with Angular | Batteries included, but TypeScript and a framework go against the brief and take longer to learn in five days. |

**Chosen: B.** Agreed with the user. Member 3 must be told before starting (they need Node.js and Android Studio).

## 5. Look and feel (decided)

- Palette: **tea-green** primary, **coffee-brown** secondary, warm cream background. Set through Ionic CSS variables (`--ion-color-primary` etc.) in one theme file.
- Large item cards: photo, name, category, price, stock badge.
- **Stock badge rule:** quantity > 10 → green "In stock"; 1–10 → orange "Low"; 0 → red "Out of stock". Badge shows quantity and unit, e.g. "12 kg".

## 6. Screens (decided)

### 6.1 Login
```
   [BrewBin logo]
   Tea & Coffee Supply
   Username [________]
   Password [________]
   [   Log in   ]
```
- Labelled inputs. Button shows a spinner and is disabled while checking.
- Empty fields → inline hint, no request sent.
- Wrong credentials → red message under the form.
- Success → Inventory screen.

### 6.2 Inventory (home)
```
 BrewBin            [Logout]
 [Search items...      ]  [Date filter]
 ┌──────────────────────────┐
 │ [img] Jasmine Green Tea   │
 │       Tea · RM 45.00      │
 │       ● 12 kg   (green)   │
 └──────────────────────────┘
                         [+]
```
- Search bar: typing (debounced) runs the wildcard name search; clearing it returns the full list.
- Date filter button opens the bottom sheet (6.5). An active filter shows as a removable chip under the search bar.
- **Search and date filter are exclusive** (Member 1's call): applying a date filter clears the search box, and typing a search removes the filter chip. This keeps each to its own endpoint, matching the brief's two separate operations, and keeps the screenshots unambiguous.
- Loading: skeleton cards. Pull-to-refresh reloads.
- Empty: "No items found" (with a hint to clear search/filter when one is active).
- FAB `+` → Add form. Tap card → Detail.
- Logout ends the PHP session and returns to Login.

### 6.3 Item detail
- Large photo, all fields, Edit and Delete buttons.
- Gets its item from the list (passed in app state); no single-item endpoint. After Edit saves, the app returns to the refreshed list, so stale detail data never shows.
- Delete opens an `ion-alert`: "Delete Jasmine Green Tea? Cancel / Delete". On success: toast, back to list.

### 6.4 Add / Edit item (one form)
- Fields with labels: Photo (picker + preview; in Edit shows current photo with "Replace"), Name, Category (select), Quantity, Unit (select), Unit price (RM), Date received.
- Photo picker is a plain `<input type="file" accept="image/*">` (Member 1's call): on Android it already offers camera or gallery, and it adds no Capacitor plugin or permissions to Member 3's build.
- Before upload, the app shrinks the photo in a `<canvas>` to at most 1024 px on the long side, JPEG quality 0.8 (Member 1's call). Phone photos are 3–12 MB; PHP's default upload limit is 2 MB. This keeps uploads well under it.
- Validation before sending: required fields, quantity integer ≥ 0, price number ≥ 0, photo required on Add (optional on Edit). Red hints under bad fields.
- Save button shows spinner. Success → toast "Item saved", back to list (refreshed).

### 6.5 Date filter (bottom sheet)
- Start date, End date, Apply, Clear.
- End before start → message "End date must be on or after start date", nothing sent.
- Inclusive range (items received on or between the dates).

## 7. Data fields (proposed to Member 2)

| Field | MySQL type | Notes |
|---|---|---|
| `item_id` | INT AUTO_INCREMENT PK | |
| `item_name` | VARCHAR(100) | search target |
| `category` | VARCHAR(50) | plain text, so new categories need no schema change |
| `quantity` | INT | drives the stock badge |
| `unit` | VARCHAR(20) | kg, box, bottle, pack, pcs |
| `unit_price` | DECIMAL(10,2) | RM |
| `date_received` | DATE | date-range filter |
| `image_path` | VARCHAR(255) | path to uploaded image |

**Categories:** Tea, Coffee, Syrups & Mixes, Cups & Packaging. **Units:** kg, g, box, bottle, pack, pcs.

These need Member 2's agreement (brief lists "Decide database fields" as Members 1 and 2).

## 8. Frontend structure (Member 1's calls)

```
ionic-client/
  index.html
  src/
    main.js          Ionic setup, router
    config.js        API_BASE_URL (one place to change for the public host)
    api.js           every backend call; MOCK mode flag
    mock-data.js     sample BrewBin items for building without a backend
    pages/           login, inventory, item-detail, item-form
    components/      item-card, stock-badge, date-filter-sheet
    theme/           variables.css (palette), app.css
  public/images/     logo, sample item photos, placeholder image
```

- Navigation with `ion-router` + `ion-nav`/`ion-router-outlet` and web components for pages.
- **All network calls live in `api.js`.** Each function returns a Promise of plain data or throws an error with a user-facing message. With `MOCK = true`, they return mock data, so the whole UI can be built and screenshotted before the backend is ready. Member 3 wires the real `fetch()` calls inside these same functions; pages do not change.
- **Where Member 1 stops:** Member 1 writes every `api.js` function signature, the mock implementations, and a `// TODO Member 3: real fetch` marker in each. Member 1 does not write the real `fetch()` code. Mocks simulate a short delay and can simulate errors (wrong login, 401, empty results) so every feedback state is built and screenshotted.
- **Handover date:** UI complete on `frontend` branch by **16 Dec** (group timeline: 17 Dec integration).

## 9. API contract the frontend expects (to agree with Members 2 and 3)

Proposed; final names are Member 2's. Responses are JSON `{ "success": bool, "message": string, "data": ... }`. Unauthenticated requests return HTTP 401 → app returns to Login.

| `api.js` function | Endpoint | Input |
|---|---|---|
| `login(username, password)` | `POST login.php` | form fields |
| `logout()` | `POST logout.php` | — |
| `getItems()` | `GET get_items.php` | — |
| `searchItems(term)` | `GET search_items.php?q=` | term |
| `filterItems(start, end)` | `GET filter_items.php?start=&end=` | `YYYY-MM-DD` |
| `addItem(formData)` | `POST add_item.php` | multipart, includes `image` file |
| `updateItem(id, formData)` | `POST update_item.php` | multipart, `image` optional |
| `deleteItem(id)` | `POST delete_item.php` | `item_id` |

Item objects use the field names in section 7, plus `image_url` (full URL the app can put in `<img src>`).

## 10. Risk the group must handle: session cookie from the APK

The APK runs on origin `https://localhost` (Capacitor), but the PHP backend is on the public host, so the session cookie is cross-site. Without care, login "succeeds" and every next call returns 401. Options:
- Use Capacitor's native HTTP (`CapacitorHttp` enabled in `capacitor.config`), which patches `fetch()` and keeps cookies natively. Simplest.
- Or: `fetch(..., { credentials: 'include' })` + PHP sends `Access-Control-Allow-Origin: https://localhost`, `Access-Control-Allow-Credentials: true`, and the session cookie with `SameSite=None; Secure` over HTTPS.

Member 3 writes the real `fetch` calls (with `credentials: 'include'`) and, with Member 2, picks the fix. Member 1 flags this to them at handover.

## 11. Deliverables from Member 1

- `ionic-client/` source on the `frontend` branch.
- Screenshots: login, inventory list, detail, add, edit, delete confirm, plus feedback states.
- Member 1's section of the AI documentation (this conversation counts as AI use).

## 12. Left to the builder

- Exact spacing, font choice, icons, animation.
- Debounce delay for search.
- Skeleton card design.
- Sample item names and photos (around 10–15 items across all four categories, with a few low and out-of-stock).

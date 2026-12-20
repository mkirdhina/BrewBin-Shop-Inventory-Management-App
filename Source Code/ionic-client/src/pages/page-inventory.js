import { getItems, searchItems, filterItems, logout } from '../api.js';
import { chooseQuery, summarize, stockCounts, filterByStock } from '../lib/query.js';
import { formatRange } from '../lib/format.js';
import { goTo, setSelectedItem, getListView, setListView } from '../state.js';
import { showError } from '../ui/feedback.js';
import { openDateFilter } from '../components/date-filter-sheet.js';
import '../components/item-card.js';

const SKELETON = `
  <ion-card class="item-card skeleton-card">
    <div class="item-card-row">
      <ion-skeleton-text animated class="skeleton-img"></ion-skeleton-text>
      <div class="item-card-body" style="flex:1">
        <ion-skeleton-text animated style="width: 75%; height: 18px"></ion-skeleton-text>
        <ion-skeleton-text animated style="width: 50%; height: 14px"></ion-skeleton-text>
        <ion-skeleton-text animated style="width: 40%; height: 22px; border-radius: 999px"></ion-skeleton-text>
      </div>
    </div>
  </ion-card>`;

class PageInventory extends HTMLElement {
  connectedCallback() {
    this.classList.add('ion-page');
    const view = getListView(); // restore search / filter after Back
    this.search = view.search;
    this.range = null; // {start, end} when the date filter is on
    this.stock = view.stock ?? 'all'; // stock tile: 'all' | 'restock' | 'out'
    this.items = [];
    this.loadError = null;
    this.requestId = 0;
    this.innerHTML = `
      <ion-header>
        <ion-toolbar>
          <ion-title><span class="brand-title"><img src="images/logo.svg" alt="" /> BrewBin</span></ion-title>
          <ion-buttons slot="end">
            <ion-button class="logout-button" fill="clear" aria-label="Log out">
              <ion-icon slot="start" name="log-out-outline"></ion-icon> Logout
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
        <ion-toolbar class="search-toolbar">
          <div class="search-row">
            <ion-searchbar placeholder="Search items by name" debounce="400" show-clear-button="focus"
              aria-label="Search items by name"></ion-searchbar>
            <ion-button class="filter-button" fill="solid" color="secondary" aria-label="Filter by date received">
              <ion-icon slot="icon-only" name="calendar-outline"></ion-icon>
            </ion-button>
          </div>
          <div class="active-filter" hidden></div>
        </ion-toolbar>
      </ion-header>
      <ion-content>
        <ion-refresher slot="fixed"><ion-refresher-content></ion-refresher-content></ion-refresher>
        <section class="stock-tiles" aria-label="Show items by stock">
          <button type="button" class="stock-tile" data-view="restock" aria-pressed="false">
            <span class="tile-num" data-count="restock">–</span><span class="tile-label">To restock</span>
          </button>
          <button type="button" class="stock-tile" data-view="out" aria-pressed="false">
            <span class="tile-num" data-count="out">–</span><span class="tile-label">Out of stock</span>
          </button>
          <button type="button" class="stock-tile" data-view="all" aria-pressed="false">
            <span class="tile-num" data-count="total">–</span><span class="tile-label">All items</span>
          </button>
        </section>
        <p class="list-summary sr-only" aria-live="polite"></p>
        <div class="item-list"></div>
        <div class="empty-state" hidden>
          <ion-icon name="cube-outline"></ion-icon>
          <h2 class="empty-title">No items found</h2>
          <p class="empty-hint"></p>
          <ion-button class="empty-clear" fill="outline" hidden></ion-button>
        </div>
        <div class="fab-spacer"></div>
        <ion-fab slot="fixed" vertical="bottom" horizontal="end">
          <ion-fab-button aria-label="Add item"><ion-icon name="add"></ion-icon></ion-fab-button>
        </ion-fab>
      </ion-content>`;

    this.listEl = this.querySelector('.item-list');
    this.summaryEl = this.querySelector('.list-summary');
    this.emptyEl = this.querySelector('.empty-state');
    this.searchbar = this.querySelector('ion-searchbar');
    this.searchbar.value = this.search;
    this.setRange(view.range);

    this.searchbar.addEventListener('ionInput', (e) => {
      this.search = e.detail.value ?? '';
      setListView({ search: this.search });
      if (this.range) this.setRange(null); // search and date filter are exclusive
      this.load();
    });
    this.querySelector('.filter-button').addEventListener('click', () => this.openFilter());
    this.querySelector('ion-refresher').addEventListener('ionRefresh', async (e) => {
      await this.load({ showSkeleton: false });
      e.target.complete();
    });
    this.querySelector('ion-fab-button').addEventListener('click', () => goTo('/item/new'));
    this.querySelector('.logout-button').addEventListener('click', () => this.logout());
    this.querySelector('.empty-clear').addEventListener('click', () => this.emptyAction?.());
    this.querySelectorAll('.stock-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const view = tile.dataset.view;
        this.setStock(view === this.stock ? 'all' : view); // second tap on a tile shows everything again
      });
    });
    this.listEl.addEventListener('item-select', (e) => {
      setSelectedItem(e.detail);
      goTo('/item');
    });

    // Fresh data every time the page is shown (first visit and coming back from add/edit/delete).
    this.addEventListener('ionViewWillEnter', () => this.load());
  }

  async load({ showSkeleton = true } = {}) {
    const id = ++this.requestId; // newer requests win (fast typing)
    if (showSkeleton) this.renderLoading();
    try {
      const query = chooseQuery({ search: this.search, range: this.range });
      let items;
      if (query.kind === 'filter') items = await filterItems(query.start, query.end);
      else if (query.kind === 'search') items = await searchItems(query.term);
      else items = await getItems();
      if (id !== this.requestId) return;
      this.items = items;
      this.loadError = null;
    } catch (err) {
      if (id !== this.requestId) return;
      showError(err); // keep showing the last good list
      this.loadError = err;
    }
    this.renderList();
  }

  renderLoading() {
    this.emptyEl.hidden = true;
    this.summaryEl.textContent = 'Loading stock…';
    this.listEl.classList.remove('reveal');
    this.listEl.innerHTML = SKELETON.repeat(4);
  }

  setStock(view) {
    this.stock = view;
    setListView({ stock: view });
    this.renderList();
  }

  renderList() {
    this.listEl.innerHTML = '';
    const shown = filterByStock(this.items, this.stock);
    const hasItems = shown.length > 0;
    this.summaryEl.textContent = hasItems ? summarize(shown) : '';
    this.renderCounts();
    this.listEl.classList.add('reveal');
    this.emptyEl.hidden = hasItems;
    if (!hasItems) this.renderEmpty();
    shown.forEach((item, index) => {
      const card = document.createElement('item-card');
      card.style.setProperty('--i', Math.min(index, 10)); // stagger the first cards only
      card.item = item;
      this.listEl.append(card);
    });
  }

  renderCounts() {
    const counts = stockCounts(this.items);
    for (const [key, value] of Object.entries(counts)) {
      this.querySelector(`[data-count="${key}"]`).textContent = String(value);
    }
    this.querySelector('[data-view="restock"]').classList.toggle('has-restock', counts.restock > 0);
    this.querySelector('[data-view="out"]').classList.toggle('has-out', counts.out > 0);
    this.querySelectorAll('.stock-tile').forEach((tile) => {
      tile.setAttribute('aria-pressed', String(tile.dataset.view === this.stock));
    });
  }

  renderEmpty() {
    const hint = this.emptyEl.querySelector('.empty-hint');
    const clear = this.emptyEl.querySelector('.empty-clear');
    const title = this.emptyEl.querySelector('.empty-title');
    title.textContent = 'No items found';
    const term = chooseQuery({ search: this.search }).term;
    this.emptyAction = () => this.clearAll();
    if (this.loadError) {
      title.textContent = "Couldn't load stock";
      hint.textContent = this.loadError.message || 'Please try again.';
      clear.textContent = 'Retry';
      clear.hidden = false;
      this.emptyAction = () => this.load();
    } else if (this.items.length > 0) {
      // The list has items, but none match the stock tile.
      title.textContent = this.stock === 'out' ? 'Nothing is out of stock' : 'Nothing needs restocking';
      hint.textContent = this.stock === 'out' ? 'Every item has at least 1 left.' : 'Every item has more than 10 left.';
      clear.textContent = 'Show all items';
      clear.hidden = false;
      this.emptyAction = () => this.setStock('all');
    } else if (this.range) {
      hint.textContent = `No items were received during ${formatRange(this.range.start, this.range.end)}.`;
      clear.textContent = 'Clear filter';
      clear.hidden = false;
    } else if (term) {
      hint.textContent = `No item names contain “${term}”.`;
      clear.textContent = 'Clear search';
      clear.hidden = false;
    } else {
      hint.textContent = 'Tap + to add your first item.';
      clear.hidden = true;
    }
  }

  clearAll() {
    this.search = '';
    this.searchbar.value = '';
    setListView({ search: '' });
    this.setRange(null);
    this.load();
  }

  async openFilter() {
    const result = await openDateFilter(this.range);
    if (!result) return;
    if (result.clear) this.clearDateFilter();
    else this.applyDateFilter(result.start, result.end);
  }

  applyDateFilter(start, end) {
    this.search = '';
    this.searchbar.value = ''; // exclusive with search
    setListView({ search: '' });
    this.setRange({ start, end });
    this.load();
  }

  clearDateFilter() {
    this.setRange(null);
    this.load();
  }

  setRange(range) {
    this.range = range;
    setListView({ range });
    const box = this.querySelector('.active-filter');
    box.hidden = !range;
    box.innerHTML = range
      ? `<ion-chip class="filter-chip" aria-label="Remove date filter">
           <ion-icon name="calendar-outline"></ion-icon>
           <ion-label>Received ${formatRange(range.start, range.end)}</ion-label>
           <ion-icon name="close-circle"></ion-icon>
         </ion-chip>`
      : '';
    box.querySelector('ion-chip')?.addEventListener('click', () => this.clearDateFilter());
  }

  async logout() {
    setListView({ search: '', range: null, stock: 'all' }); // next user starts with the full list
    try {
      await logout();
    } catch (err) {
      showError(err);
    }
    goTo('/login', 'root');
  }
}

if (!customElements.get('page-inventory')) customElements.define('page-inventory', PageInventory);

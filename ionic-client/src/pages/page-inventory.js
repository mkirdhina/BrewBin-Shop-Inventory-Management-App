import { getItems, searchItems, logout } from '../api.js';
import { chooseQuery, summarize } from '../lib/query.js';
import { goTo, setSelectedItem } from '../state.js';
import { showError } from '../ui/feedback.js';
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
    this.search = '';
    this.items = [];
    this.requestId = 0;
    this.innerHTML = `
      <ion-header>
        <ion-toolbar>
          <ion-title><span class="brand-title"><img src="images/logo.svg" alt="" /> BrewBin</span></ion-title>
          <ion-buttons slot="end">
            <ion-button class="logout-button" aria-label="Log out">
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
        <p class="list-summary" aria-live="polite"></p>
        <div class="item-list"></div>
        <div class="empty-state" hidden>
          <ion-icon name="cube-outline"></ion-icon>
          <h2>No items found</h2>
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

    this.searchbar.addEventListener('ionInput', (e) => {
      this.search = e.detail.value ?? '';
      this.load();
    });
    this.querySelector('ion-refresher').addEventListener('ionRefresh', async (e) => {
      await this.load({ showSkeleton: false });
      e.target.complete();
    });
    this.querySelector('ion-fab-button').addEventListener('click', () => goTo('/item/new'));
    this.querySelector('.logout-button').addEventListener('click', () => this.logout());
    this.querySelector('.empty-clear').addEventListener('click', () => this.clearAll());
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
      const query = chooseQuery({ search: this.search });
      const items = query.kind === 'search' ? await searchItems(query.term) : await getItems();
      if (id !== this.requestId) return;
      this.items = items;
    } catch (err) {
      if (id !== this.requestId) return;
      showError(err); // keep showing the last good list
    }
    this.renderList();
  }

  renderLoading() {
    this.emptyEl.hidden = true;
    this.summaryEl.textContent = 'Loading stock…';
    this.listEl.innerHTML = SKELETON.repeat(4);
  }

  renderList() {
    this.listEl.innerHTML = '';
    const hasItems = this.items.length > 0;
    this.summaryEl.textContent = hasItems ? summarize(this.items) : '';
    this.emptyEl.hidden = hasItems;
    if (!hasItems) this.renderEmpty();
    for (const item of this.items) {
      const card = document.createElement('item-card');
      card.item = item;
      this.listEl.append(card);
    }
  }

  renderEmpty() {
    const hint = this.emptyEl.querySelector('.empty-hint');
    const clear = this.emptyEl.querySelector('.empty-clear');
    const term = chooseQuery({ search: this.search }).term;
    if (term) {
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
    this.load();
  }

  async logout() {
    try {
      await logout();
    } catch (err) {
      showError(err);
    }
    goTo('/login', 'root');
  }
}

if (!customElements.get('page-inventory')) customElements.define('page-inventory', PageInventory);

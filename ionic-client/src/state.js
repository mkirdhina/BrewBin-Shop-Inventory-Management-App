// Small shared app state: the item opened from the list, and navigation.

let selectedItem = null;

export function setSelectedItem(item) {
  selectedItem = item;
}

export function getSelectedItem() {
  return selectedItem;
}

// The inventory page is rebuilt on every visit, so its search / date filter / stock tile live here.
let listView = { search: '', range: null, stock: 'all' };

export function setListView(view) {
  listView = { ...listView, ...view };
}

export function getListView() {
  return listView;
}

/** Navigate to a route such as '/inventory'. direction: 'forward' | 'back' | 'root'. */
export function goTo(path, direction = 'forward') {
  return document.querySelector('ion-router')?.push(path, direction);
}

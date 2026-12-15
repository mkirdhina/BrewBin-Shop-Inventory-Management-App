// Small shared app state: the item opened from the list, and navigation.

let selectedItem = null;

export function setSelectedItem(item) {
  selectedItem = item;
}

export function getSelectedItem() {
  return selectedItem;
}

/** Navigate to a route such as '/inventory'. direction: 'forward' | 'back' | 'root'. */
export function goTo(path, direction = 'forward') {
  return document.querySelector('ion-router')?.push(path, direction);
}

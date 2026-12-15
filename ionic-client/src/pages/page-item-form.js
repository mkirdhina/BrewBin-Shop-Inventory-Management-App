import { addItem, updateItem } from '../api.js';
import { validateItem } from '../lib/validate.js';
import { resizeImage } from '../lib/image.js';
import { buildItemForm, selectMarkup, CATEGORIES, UNITS } from '../lib/item-form.js';
import { escapeHtml } from '../lib/format.js';
import { getSelectedItem, goTo } from '../state.js';
import { showError, showToast } from '../ui/feedback.js';
import { PLACEHOLDER_IMAGE } from '../mock-data.js';

const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

class PageItemForm extends HTMLElement {
  connectedCallback() {
    this.classList.add('ion-page');
    this.isEdit = this.mode === 'edit' || location.hash.startsWith('#/item/edit');
    this.item = this.isEdit ? getSelectedItem() : null;
    if (this.isEdit && !this.item) {
      this.innerHTML = '<ion-content></ion-content>';
      queueMicrotask(() => goTo('/inventory', 'root'));
      return;
    }
    this.file = null; // newly picked photo (File)
    this.busy = false;
    const v = this.item ?? { date_received: today() };
    const photo = this.item?.image_url;

    this.innerHTML = `
      <ion-header>
        <ion-toolbar>
          <ion-buttons slot="start"><ion-back-button default-href="/inventory"></ion-back-button></ion-buttons>
          <ion-title>${this.isEdit ? 'Edit item' : 'Add item'}</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content>
        <form class="item-form" novalidate>
          <div class="photo-picker">
            <img class="photo-preview" src="${escapeHtml(photo || PLACEHOLDER_IMAGE)}" alt="Item photo preview" />
            <ion-button class="photo-button" color="secondary" size="small">
              <ion-icon slot="start" name="camera-outline"></ion-icon>
              <span class="photo-label">${photo ? 'Replace photo' : 'Choose photo'}</span>
            </ion-button>
            <input class="photo-input" type="file" accept="image/*" hidden />
          </div>
          <ion-text class="field-error photo-error" data-error="image"></ion-text>

          <ion-list lines="none" class="form-list">
            <ion-item>
              <ion-input name="item_name" label="Item name" label-placement="stacked" fill="outline"
                placeholder="e.g. Jasmine Green Tea" maxlength="100" value="${escapeHtml(v.item_name ?? '')}"></ion-input>
            </ion-item>
            <ion-text class="field-error" data-error="item_name"></ion-text>

            <ion-item>
              ${selectMarkup({ name: 'category', label: 'Category', placeholder: 'Choose a category', list: CATEGORIES, selected: v.category })}
            </ion-item>
            <ion-text class="field-error" data-error="category"></ion-text>

            <div class="form-row">
              <div>
                <ion-item>
                  <ion-input name="quantity" type="number" inputmode="numeric" min="0" step="1" label="Quantity"
                    label-placement="stacked" fill="outline" placeholder="0" value="${v.quantity ?? ''}"></ion-input>
                </ion-item>
                <ion-text class="field-error" data-error="quantity"></ion-text>
              </div>
              <div>
                <ion-item>
                  ${selectMarkup({ name: 'unit', label: 'Unit', placeholder: 'Unit', list: UNITS, selected: v.unit })}
                </ion-item>
                <ion-text class="field-error" data-error="unit"></ion-text>
              </div>
            </div>

            <ion-item>
              <ion-input name="unit_price" type="number" inputmode="decimal" min="0" step="0.01" label="Unit price (RM)"
                label-placement="stacked" fill="outline" placeholder="0.00"
                value="${v.unit_price !== undefined ? Number(v.unit_price).toFixed(2) : ''}"></ion-input>
            </ion-item>
            <ion-text class="field-error" data-error="unit_price"></ion-text>

            <ion-item>
              <ion-input name="date_received" type="date" label="Date received" label-placement="stacked"
                fill="outline" value="${escapeHtml(v.date_received ?? '')}"></ion-input>
            </ion-item>
            <ion-text class="field-error" data-error="date_received"></ion-text>
          </ion-list>
        </form>
      </ion-content>
      <ion-footer class="detail-footer">
        <ion-toolbar>
          <div class="detail-actions">
            <ion-button class="save-button" expand="block" fill="solid" color="primary">${this.isEdit ? 'Save changes' : 'Add item'}</ion-button>
          </div>
        </ion-toolbar>
      </ion-footer>`;

    this.preview = this.querySelector('.photo-preview');
    this.fileInput = this.querySelector('.photo-input');
    this.saveButton = this.querySelector('.save-button');
    this.preview.addEventListener('error', () => { this.preview.src = PLACEHOLDER_IMAGE; });
    this.querySelector('.photo-button').addEventListener('click', () => this.fileInput.click());
    this.preview.addEventListener('click', () => this.fileInput.click());
    this.fileInput.addEventListener('change', () => this.pickPhoto());
    this.saveButton.addEventListener('click', () => this.save());
    this.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); this.save(); });
  }

  pickPhoto() {
    const file = this.fileInput.files?.[0];
    this.fileInput.value = ''; // allow picking the same file again
    if (!file) return;
    if (!String(file.type).startsWith('image/')) {
      this.showErrors({ image: 'Please choose an image file' });
      return;
    }
    this.file = file;
    this.showErrors({});
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = URL.createObjectURL(file);
    this.preview.src = this.previewUrl;
    this.querySelector('.photo-label').textContent = 'Replace photo';
  }

  values() {
    const get = (name) => this.querySelector(`[name="${name}"]`).value ?? '';
    return {
      item_name: String(get('item_name')),
      category: String(get('category')),
      quantity: String(get('quantity')),
      unit: String(get('unit')),
      unit_price: String(get('unit_price')),
      date_received: String(get('date_received')),
      image: this.file,
    };
  }

  showErrors(errors) {
    this.querySelectorAll('[data-error]').forEach((el) => {
      el.textContent = errors[el.dataset.error] ?? '';
    });
  }

  setBusy(busy) {
    this.busy = busy;
    this.saveButton.disabled = busy;
    this.saveButton.innerHTML = busy
      ? '<ion-spinner name="crescent"></ion-spinner>&nbsp;Saving…'
      : (this.isEdit ? 'Save changes' : 'Add item');
  }

  async save() {
    if (this.busy) return; // ignore double taps
    const values = this.values();
    const { valid, errors } = validateItem(values, { requireImage: !this.isEdit });
    this.showErrors(errors);
    if (!valid) {
      showToast('Please fix the highlighted fields', 'warning');
      this.querySelector('.field-error:not(:empty)')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    this.setBusy(true);
    try {
      const image = this.file ? await resizeImage(this.file) : undefined;
      const body = buildItemForm(values, { itemId: this.item?.item_id, image });
      if (this.isEdit) await updateItem(this.item.item_id, body);
      else await addItem(body);
      showToast('Item saved');
      goTo('/inventory', 'root');
    } catch (err) {
      showError(err);
    } finally {
      if (this.isConnected) this.setBusy(false);
    }
  }
}

if (!customElements.get('page-item-form')) customElements.define('page-item-form', PageItemForm);

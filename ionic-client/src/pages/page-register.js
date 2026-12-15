import { register } from '../api.js';
import { validateRegister } from '../lib/validate.js';
import { goTo } from '../state.js';
import { showError, showToast } from '../ui/feedback.js';
import { inputField, readValues, showFieldErrors, setButtonBusy } from '../ui/account-form.js';

const FIELDS = ['full_name', 'username', 'email', 'password', 'confirm'];
const LABEL = 'Create account';

class PageRegister extends HTMLElement {
  connectedCallback() {
    this.classList.add('ion-page');
    this.busy = false;
    this.innerHTML = `
      <ion-header>
        <ion-toolbar>
          <ion-buttons slot="start"><ion-back-button default-href="/login" text=""></ion-back-button></ion-buttons>
          <ion-title>Create account</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="account-content">
        <div class="account-wrap">
          <p class="account-intro">Set up a staff account to manage BrewBin stock.</p>
          <form class="login-card" novalidate>
            <ion-list lines="none">
              ${inputField({ name: 'full_name', label: 'Full name', autocomplete: 'name', placeholder: 'e.g. Aina Rahman' })}
              ${inputField({ name: 'username', label: 'Username', autocomplete: 'username', placeholder: '3–20 letters, numbers or _' })}
              ${inputField({ name: 'email', label: 'Email', type: 'email', autocomplete: 'email', placeholder: 'you@example.com' })}
              ${inputField({ name: 'password', label: 'Password', type: 'password', autocomplete: 'new-password', placeholder: 'At least 8 characters' })}
              ${inputField({ name: 'confirm', label: 'Confirm password', type: 'password', autocomplete: 'new-password', placeholder: 'Type it again' })}
            </ion-list>
            <p class="form-message" role="alert" hidden></p>
            <ion-button type="submit" expand="block" size="large" class="login-button submit-button">${LABEL}</ion-button>
          </form>
          <p class="account-switch">Already have an account?
            <ion-button fill="clear" size="small" class="text-link login-link">Log in</ion-button></p>
        </div>
      </ion-content>`;

    this.button = this.querySelector('.submit-button');
    this.message = this.querySelector('.form-message');
    this.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); this.submit(); });
    this.querySelector('.login-link').addEventListener('click', () => goTo('/login', 'back'));
  }

  async submit() {
    if (this.busy) return; // ignore double taps
    this.message.hidden = true;
    const values = readValues(this, FIELDS);
    const { valid, errors } = validateRegister(values);
    showFieldErrors(this, errors);
    if (!valid) return;

    this.busy = true;
    setButtonBusy(this.button, true, LABEL, 'Creating…');
    try {
      const { full_name, username, email, password } = values;
      await register({ full_name, username, email, password });
      showToast('Account created. Please log in.');
      await goTo('/login', 'back');
    } catch (err) {
      if (err.status === 409) showFieldErrors(this, { username: err.message });
      else showError(err);
    } finally {
      this.busy = false;
      setButtonBusy(this.button, false, LABEL);
    }
  }
}

if (!customElements.get('page-register')) customElements.define('page-register', PageRegister);

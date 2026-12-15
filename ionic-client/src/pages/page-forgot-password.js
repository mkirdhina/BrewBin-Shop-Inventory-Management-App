import { resetPassword } from '../api.js';
import { validateResetPassword } from '../lib/validate.js';
import { goTo } from '../state.js';
import { showError, showToast } from '../ui/feedback.js';
import { inputField, readValues, showFieldErrors, setButtonBusy } from '../ui/account-form.js';

const FIELDS = ['username', 'email', 'password', 'confirm'];
const LABEL = 'Reset password';

class PageForgotPassword extends HTMLElement {
  connectedCallback() {
    this.classList.add('ion-page');
    this.busy = false;
    this.innerHTML = `
      <ion-header>
        <ion-toolbar>
          <ion-buttons slot="start"><ion-back-button default-href="/login" text=""></ion-back-button></ion-buttons>
          <ion-title>Forgot password</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="account-content">
        <div class="account-wrap">
          <div class="account-badge"><ion-icon name="key-outline"></ion-icon></div>
          <p class="account-intro">Enter your username and the email you signed up with, then choose a new password.</p>
          <form class="login-card" novalidate>
            <ion-list lines="none">
              ${inputField({ name: 'username', label: 'Username', autocomplete: 'username', placeholder: 'Your username' })}
              ${inputField({ name: 'email', label: 'Email', type: 'email', autocomplete: 'email', placeholder: 'you@example.com' })}
              ${inputField({ name: 'password', label: 'New password', type: 'password', autocomplete: 'new-password', placeholder: 'At least 8 characters' })}
              ${inputField({ name: 'confirm', label: 'Confirm new password', type: 'password', autocomplete: 'new-password', placeholder: 'Type it again' })}
            </ion-list>
            <p class="form-message" role="alert" hidden></p>
            <ion-button type="submit" expand="block" size="large" class="login-button submit-button">${LABEL}</ion-button>
          </form>
        </div>
      </ion-content>`;

    this.button = this.querySelector('.submit-button');
    this.message = this.querySelector('.form-message');
    this.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); this.submit(); });
  }

  async submit() {
    if (this.busy) return; // ignore double taps
    this.message.hidden = true;
    const values = readValues(this, FIELDS);
    const { valid, errors } = validateResetPassword(values);
    showFieldErrors(this, errors);
    if (!valid) return;

    this.busy = true;
    setButtonBusy(this.button, true, LABEL, 'Saving…');
    try {
      const { username, email, password } = values;
      await resetPassword({ username, email, password });
      showToast('Password updated. Log in with your new password.');
      await goTo('/login', 'back');
    } catch (err) {
      if (err.status === 404) {
        this.message.textContent = err.message;
        this.message.hidden = false;
      } else {
        showError(err);
      }
    } finally {
      this.busy = false;
      setButtonBusy(this.button, false, LABEL);
    }
  }
}

if (!customElements.get('page-forgot-password')) customElements.define('page-forgot-password', PageForgotPassword);

import { login } from '../api.js';
import { validateLogin } from '../lib/validate.js';
import { goTo } from '../state.js';
import { showError } from '../ui/feedback.js';

class PageLogin extends HTMLElement {
  connectedCallback() {
    this.classList.add('ion-page');
    this.busy = false;
    this.innerHTML = `
      <ion-content class="login-content" fullscreen>
        <div class="login-wrap">
          <div class="login-brand">
            <img src="images/logo.svg" alt="" class="login-logo" />
            <h1>BrewBin</h1>
            <p>Tea &amp; Coffee Supply · Inventory</p>
          </div>
          <form class="login-card" novalidate>
            <ion-list lines="none">
              <ion-item>
                <ion-input name="username" label="Username" label-placement="stacked" fill="outline"
                  autocomplete="username" autocapitalize="off" placeholder="Enter username"></ion-input>
              </ion-item>
              <ion-text class="field-error" data-error="username"></ion-text>
              <ion-item>
                <ion-input name="password" type="password" label="Password" label-placement="stacked" fill="outline"
                  autocomplete="current-password" placeholder="Enter password">
                  <ion-input-password-toggle slot="end"></ion-input-password-toggle>
                </ion-input>
              </ion-item>
              <ion-text class="field-error" data-error="password"></ion-text>
            </ion-list>
            <div class="forgot-row">
              <ion-button fill="clear" size="small" class="text-link forgot-link">Forgot password?</ion-button>
            </div>
            <p class="form-message" role="alert" hidden></p>
            <ion-button type="submit" expand="block" size="large" class="login-button">Log in</ion-button>
            <div class="or-divider"><span>New to BrewBin?</span></div>
            <ion-button expand="block" fill="outline" class="register-link">
              <ion-icon slot="start" name="person-add-outline"></ion-icon> Create an account
            </ion-button>
          </form>
        </div>
      </ion-content>`;

    this.form = this.querySelector('form');
    this.button = this.querySelector('.login-button');
    this.message = this.querySelector('.form-message');
    this.form.addEventListener('submit', (e) => { e.preventDefault(); this.submit(); });
    this.querySelector('.forgot-link').addEventListener('click', () => goTo('/forgot-password'));
    this.querySelector('.register-link').addEventListener('click', () => goTo('/register'));
    // Enter key in either field submits.
    this.querySelectorAll('ion-input').forEach((input) =>
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.submit(); }));
  }

  value(name) {
    return this.querySelector(`ion-input[name="${name}"]`).value ?? '';
  }

  showErrors(errors) {
    this.querySelectorAll('[data-error]').forEach((el) => {
      el.textContent = errors[el.dataset.error] ?? '';
    });
  }

  setBusy(busy) {
    this.busy = busy;
    this.button.disabled = busy;
    this.button.innerHTML = busy ? '<ion-spinner name="crescent"></ion-spinner>&nbsp;Checking…' : 'Log in';
  }

  async submit() {
    if (this.busy) return; // ignore double taps
    const username = String(this.value('username')).trim();
    const password = String(this.value('password'));
    this.message.hidden = true;

    const { valid, errors } = validateLogin({ username, password });
    this.showErrors(errors);
    if (!valid) return;

    this.setBusy(true);
    try {
      await login(username, password);
      this.querySelector('ion-input[name="password"]').value = '';
      await goTo('/inventory', 'root');
    } catch (err) {
      if (err.status === 401) {
        this.message.textContent = err.message; // "Wrong username or password"
        this.message.hidden = false;
      } else {
        showError(err);
      }
    } finally {
      this.setBusy(false);
    }
  }
}

if (!customElements.get('page-login')) customElements.define('page-login', PageLogin);

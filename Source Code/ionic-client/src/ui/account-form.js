// Shared pieces for the Login, Register and Forgot password forms.

/** One outlined input with its error line underneath. */
export function inputField({ name, label, type = 'text', autocomplete = 'off', placeholder = '' }) {
  const toggle = type === 'password' ? '<ion-input-password-toggle slot="end"></ion-input-password-toggle>' : '';
  return `
    <ion-item>
      <ion-input name="${name}" type="${type}" label="${label}" label-placement="stacked" fill="outline"
        autocomplete="${autocomplete}" autocapitalize="off" placeholder="${placeholder}">${toggle}</ion-input>
    </ion-item>
    <ion-text class="field-error" data-error="${name}"></ion-text>`;
}

/** Read the named inputs. Passwords are kept as typed; other fields are trimmed. */
export function readValues(root, names) {
  const values = {};
  for (const name of names) {
    const input = root.querySelector(`ion-input[name="${name}"]`);
    const raw = String(input?.value ?? '');
    values[name] = input?.type === 'password' ? raw : raw.trim();
  }
  return values;
}

/** Put each message under its field; clears fields without an error. */
export function showFieldErrors(root, errors) {
  root.querySelectorAll('[data-error]').forEach((el) => {
    el.textContent = errors[el.dataset.error] ?? '';
  });
}

/** Swap a submit button to a spinner while a request runs. */
export function setButtonBusy(button, busy, idleLabel, busyLabel) {
  button.disabled = busy;
  button.innerHTML = busy ? `<ion-spinner name="crescent"></ion-spinner>&nbsp;${busyLabel}` : idleLabel;
}

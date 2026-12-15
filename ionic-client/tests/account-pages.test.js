import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/api.js', () => ({ register: vi.fn(), resetPassword: vi.fn(), login: vi.fn() }));
vi.mock('../src/ui/feedback.js', () => ({ showError: vi.fn(), showToast: vi.fn() }));
vi.mock('../src/state.js', () => ({ goTo: vi.fn() }));

const api = await import('../src/api.js');
const { showToast } = await import('../src/ui/feedback.js');
const { goTo } = await import('../src/state.js');
await import('../src/pages/page-register.js');
await import('../src/pages/page-forgot-password.js');
await import('../src/pages/page-login.js');

function mount(tag) {
  const page = document.createElement(tag);
  document.body.append(page);
  return page;
}
function fill(page, values) {
  for (const [name, value] of Object.entries(values)) page.querySelector(`ion-input[name="${name}"]`).value = value;
}
const errorFor = (page, name) => page.querySelector(`[data-error="${name}"]`).textContent;

const signup = { full_name: 'Aina Rahman', username: 'aina_cafe', email: 'aina@example.com', password: 'kopi1234', confirm: 'kopi1234' };

beforeEach(() => {
  document.body.innerHTML = '';
  vi.clearAllMocks();
});

describe('<page-register>', () => {
  it('shows field errors and sends nothing when the form is empty', async () => {
    const page = mount('page-register');
    await page.submit();
    expect(errorFor(page, 'full_name')).toBe('Enter your full name');
    expect(errorFor(page, 'confirm')).toBe('');
    expect(api.register).not.toHaveBeenCalled();
  });
  it('creates the account once on a double tap, then goes to Login', async () => {
    api.register.mockResolvedValue({ username: 'aina_cafe' });
    const page = mount('page-register');
    fill(page, signup);
    await Promise.all([page.submit(), page.submit()]);
    expect(api.register).toHaveBeenCalledTimes(1);
    expect(api.register).toHaveBeenCalledWith({ full_name: 'Aina Rahman', username: 'aina_cafe', email: 'aina@example.com', password: 'kopi1234' });
    expect(showToast).toHaveBeenCalledWith('Account created. Please log in.');
    expect(goTo).toHaveBeenCalledWith('/login', 'back');
  });
  it('shows "taken" under the username field', async () => {
    api.register.mockRejectedValue(Object.assign(new Error('That username is already taken'), { status: 409 }));
    const page = mount('page-register');
    fill(page, signup);
    await page.submit();
    expect(errorFor(page, 'username')).toBe('That username is already taken');
    expect(goTo).not.toHaveBeenCalled();
  });
});

describe('<page-forgot-password>', () => {
  const reset = { username: 'demo', email: 'demo@brewbin.test', password: 'newpass99', confirm: 'newpass99' };
  it('resets the password and goes to Login', async () => {
    api.resetPassword.mockResolvedValue();
    const page = mount('page-forgot-password');
    fill(page, reset);
    await page.submit();
    expect(api.resetPassword).toHaveBeenCalledWith({ username: 'demo', email: 'demo@brewbin.test', password: 'newpass99' });
    expect(showToast).toHaveBeenCalledWith('Password updated. Log in with your new password.');
    expect(goTo).toHaveBeenCalledWith('/login', 'back');
  });
  it('shows the mismatch message on the form', async () => {
    api.resetPassword.mockRejectedValue(Object.assign(new Error("Username and email don't match any account"), { status: 404 }));
    const page = mount('page-forgot-password');
    fill(page, reset);
    await page.submit();
    const message = page.querySelector('.form-message');
    expect(message.hidden).toBe(false);
    expect(message.textContent).toBe("Username and email don't match any account");
  });
});

describe('<page-login> links', () => {
  it('opens Register from "Create an account"', () => {
    mount('page-login').querySelector('.register-link').click();
    expect(goTo).toHaveBeenCalledWith('/register');
  });
  it('opens Forgot password from "Forgot password?"', () => {
    mount('page-login').querySelector('.forgot-link').click();
    expect(goTo).toHaveBeenCalledWith('/forgot-password');
  });
});

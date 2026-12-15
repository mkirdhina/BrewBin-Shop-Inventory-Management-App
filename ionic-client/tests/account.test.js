import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validateRegister, validateResetPassword } from '../src/lib/validate.js';
import { login, register, resetPassword, onUnauthorized, __mock } from '../src/api.js';

const goodSignup = {
  full_name: 'Aina Rahman', username: 'aina_cafe', email: 'aina@example.com',
  password: 'kopi1234', confirm: 'kopi1234',
};

describe('validateRegister', () => {
  it('accepts a complete sign-up', () => {
    expect(validateRegister(goodSignup)).toEqual({ valid: true, errors: {} });
  });
  it('requires a full name', () => {
    expect(validateRegister({ ...goodSignup, full_name: '  ' }).errors.full_name).toBe('Enter your full name');
  });
  it('requires a 3–20 character username of letters, numbers or _', () => {
    const msg = 'Username: 3–20 letters, numbers or _';
    expect(validateRegister({ ...goodSignup, username: 'ab' }).errors.username).toBe(msg);
    expect(validateRegister({ ...goodSignup, username: 'has space' }).errors.username).toBe(msg);
  });
  it('requires a valid email', () => {
    expect(validateRegister({ ...goodSignup, email: 'aina@' }).errors.email).toBe('Enter a valid email address');
  });
  it('requires a password of at least 8 characters', () => {
    expect(validateRegister({ ...goodSignup, password: 'short', confirm: 'short' }).errors.password)
      .toBe('Password must be at least 8 characters');
  });
  it('requires the passwords to match', () => {
    expect(validateRegister({ ...goodSignup, confirm: 'kopi12345' }).errors.confirm).toBe('Passwords do not match');
  });
});

describe('validateResetPassword', () => {
  const good = { username: 'demo', email: 'demo@brewbin.test', password: 'newpass99', confirm: 'newpass99' };
  it('accepts a complete reset', () => {
    expect(validateResetPassword(good)).toEqual({ valid: true, errors: {} });
  });
  it('requires the username and a valid email', () => {
    const { errors } = validateResetPassword({ ...good, username: '', email: 'x' });
    expect(errors.username).toBe('Enter your username');
    expect(errors.email).toBe('Enter a valid email address');
  });
  it('checks the new password length and match', () => {
    expect(validateResetPassword({ ...good, password: 'abc', confirm: 'abc' }).errors.password)
      .toBe('Password must be at least 8 characters');
    expect(validateResetPassword({ ...good, confirm: 'other' }).errors.confirm).toBe('Passwords do not match');
  });
});

describe('register and resetPassword (mock API)', () => {
  beforeEach(() => {
    __mock.reset({ delay: 0 });
    onUnauthorized(null);
  });

  it('creates an account that can then log in', async () => {
    await expect(register(goodSignup)).resolves.toEqual({ username: 'aina_cafe' });
    await expect(login('aina_cafe', 'kopi1234')).resolves.toEqual({ username: 'aina_cafe' });
  });
  it('does not log the new user in by itself', async () => {
    await register(goodSignup);
    await expect(login('aina_cafe', 'wrong-pass')).rejects.toMatchObject({ status: 401 });
  });
  it('refuses a username that is taken, without the logged-out handler', async () => {
    const spy = vi.fn();
    onUnauthorized(spy);
    await expect(register({ ...goodSignup, username: 'demo' }))
      .rejects.toMatchObject({ status: 409, message: 'That username is already taken' });
    expect(spy).not.toHaveBeenCalled();
  });
  it('treats usernames as case-insensitive when checking if taken', async () => {
    await expect(register({ ...goodSignup, username: 'DEMO' })).rejects.toMatchObject({ status: 409 });
  });
  it('resets the password when username and email match', async () => {
    await resetPassword({ username: 'demo', email: 'DEMO@brewbin.test', password: 'newpass99' });
    await expect(login('demo', 'brewbin2026')).rejects.toMatchObject({ status: 401 });
    await expect(login('demo', 'newpass99')).resolves.toEqual({ username: 'demo' });
  });
  it('refuses a reset when the email does not match', async () => {
    await expect(resetPassword({ username: 'demo', email: 'other@example.com', password: 'newpass99' }))
      .rejects.toMatchObject({ status: 404, message: "Username and email don't match any account" });
    await expect(login('demo', 'brewbin2026')).resolves.toEqual({ username: 'demo' });
  });
  it('forgets registered accounts on reset (fresh demo state)', async () => {
    await register(goodSignup);
    __mock.reset({ delay: 0 });
    await expect(login('aina_cafe', 'kopi1234')).rejects.toMatchObject({ status: 401 });
  });
});

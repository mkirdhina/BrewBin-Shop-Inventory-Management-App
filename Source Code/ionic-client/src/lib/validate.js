// Client-side checks run before any request is sent.

const isBlank = (v) => v === undefined || v === null || String(v).trim() === '';

function result(errors) {
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateLogin({ username, password }) {
  const errors = {};
  if (isBlank(username)) errors.username = 'Enter your username';
  if (isBlank(password)) errors.password = 'Enter your password';
  return result(errors);
}

const USERNAME = /^[A-Za-z0-9_]{3,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

function checkNewPassword(errors, { password, confirm }) {
  if (String(password ?? '').length < MIN_PASSWORD) errors.password = `Password must be at least ${MIN_PASSWORD} characters`;
  if (String(confirm ?? '') !== String(password ?? '')) errors.confirm = 'Passwords do not match';
}

function checkEmail(errors, email) {
  if (!EMAIL.test(String(email ?? '').trim())) errors.email = 'Enter a valid email address';
}

export function validateRegister(values) {
  const errors = {};
  if (isBlank(values.full_name)) errors.full_name = 'Enter your full name';
  if (!USERNAME.test(String(values.username ?? '').trim())) errors.username = 'Username: 3–20 letters, numbers or _';
  checkEmail(errors, values.email);
  checkNewPassword(errors, values);
  return result(errors);
}

export function validateResetPassword(values) {
  const errors = {};
  if (isBlank(values.username)) errors.username = 'Enter your username';
  checkEmail(errors, values.email);
  checkNewPassword(errors, values);
  return result(errors);
}

export function validateItem(values, { requireImage }) {
  const errors = {};
  if (isBlank(values.item_name)) errors.item_name = 'Enter the item name';
  if (isBlank(values.category)) errors.category = 'Choose a category';
  if (isBlank(values.unit)) errors.unit = 'Choose a unit';
  if (isBlank(values.date_received)) errors.date_received = 'Choose the date received';

  const qty = String(values.quantity ?? '').trim();
  if (!/^\d+$/.test(qty)) errors.quantity = 'Quantity must be a whole number, 0 or more';

  const price = String(values.unit_price ?? '').trim();
  if (price === '' || !/^\d+(\.\d{1,2})?$/.test(price)) {
    errors.unit_price = 'Price must be a number, 0 or more (e.g. 12.50)';
  }

  if (values.image) {
    if (!isImageFile(values.image)) errors.image = 'Please choose an image file';
  } else if (requireImage) {
    errors.image = 'Add a photo of the item';
  }
  return result(errors);
}

export function validateDateRange(start, end) {
  if (isBlank(start) || isBlank(end)) return { valid: false, message: 'Choose both dates' };
  // ISO dates (YYYY-MM-DD) compare correctly as strings.
  if (end < start) return { valid: false, message: 'End date must be on or after start date' };
  return { valid: true };
}

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i;

/** Image by MIME type, or by extension when the picker reports no type (some Android pickers). */
export function isImageFile(file) {
  const type = String(file?.type ?? '');
  if (type) return type.startsWith('image/');
  return IMAGE_EXTENSION.test(String(file?.name ?? ''));
}

export function normalizeSearch(term) {
  return String(term ?? '').trim();
}

// Mirrors backend/src/validators/auth.validator.js (the server always checks again)
export const PASSWORD_RULES = [
  { label: '8 or more characters', test: (v) => v.length >= 8 },
  { label: 'A lowercase letter', test: (v) => /[a-z]/.test(v) },
  { label: 'An uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'A number', test: (v) => /\d/.test(v) },
];

export const checkUsername = (v) =>
  /^[A-Za-z0-9_]{3,30}$/.test(v.trim()) ? '' : 'Use 3 to 30 letters, numbers or underscores';

export const checkEmail = (v) => {
  const s = v.trim();
  if (!s) return 'Enter your email';
  return s.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? '' : 'Enter a valid email, like name@example.com';
};

export const checkNewPassword = (v) => {
  if (v.length > 72) return 'Use 72 characters or fewer';
  return PASSWORD_RULES.every((r) => r.test(v)) ? '' : 'Password does not meet all the requirements';
};

export const checkConfirm = (password, confirm) => {
  if (!confirm) return 'Enter the password again';
  return password === confirm ? '' : 'Passwords do not match';
};

export const checkRequired = (v, message) => (v.trim() ? '' : message);

export const checkCode = (v) => (/^\d{6}$/.test(v.trim()) ? '' : 'Enter the 6-digit code');

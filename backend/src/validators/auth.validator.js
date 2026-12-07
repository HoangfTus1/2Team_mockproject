const { z } = require('zod');

const password = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[a-z]/, 'Password needs a lowercase letter')
  .regex(/[A-Z]/, 'Password needs an uppercase letter')
  .regex(/\d/, 'Password needs a digit');

const register = z.object({
  username: z.string().trim().regex(/^[A-Za-z0-9_]{3,30}$/, 'Username must be 3-30 chars: letters, digits, underscore'),
  email: z.string().trim().toLowerCase().email('Invalid email').max(255),
  password,
});

const login = z.object({
  identifier: z.string().trim().min(1, 'Email or username is required').max(255),
  password: z.string().min(1, 'Password is required').max(72),
});

const email = z.string().trim().toLowerCase().email('Invalid email').max(255);

const forgotPassword = z.object({ email });

const resetPassword = z.object({
  email,
  code: z.string().trim().regex(/^\d{6}$/, 'Code must be 6 digits'),
  password,
});

module.exports = { register, login, forgotPassword, resetPassword };
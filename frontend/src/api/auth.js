import { request } from './client.js';

const post = (path, body, token) => request(`/auth${path}`, { method: 'POST', body, token });

export const authApi = {
  register: (data) => post('/register', data),
  login: (data) => post('/login', data),
  logout: (token) => post('/logout', undefined, token),
  me: (token) => request('/auth/me', { token }),
  forgotPassword: (data) => post('/forgot-password', data),
  resetPassword: (data) => post('/reset-password', data),
};
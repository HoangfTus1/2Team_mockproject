// "Keep me signed in" uses localStorage; otherwise the token lasts until the tab closes.
const KEY = 'hs_token';

export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(token, remember) {
    this.clear();
    try {
      (remember ? localStorage : sessionStorage).setItem(KEY, token);
    } catch {
      /* storage blocked: the session lasts until reload */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
    } catch {
      /* nothing to clear */
    }
  },
};

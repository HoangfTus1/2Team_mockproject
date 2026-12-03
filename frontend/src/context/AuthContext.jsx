import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth.js';
import { tokenStorage } from '../utils/tokenStorage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStorage.get());
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (tokenStorage.get() ? 'loading' : 'ready'));

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    setUser(null);
    setStatus('ready');
  }, []);

  const restore = useCallback(async () => {
    const saved = tokenStorage.get();
    if (!saved) return clearSession();
    setStatus('loading');
    try {
      const data = await authApi.me(saved);
      setUser(data.user);
      setToken(saved);
      setStatus('ready');
    } catch (err) {
      if (err.status === 401) clearSession();
      else setStatus('error');
    }
  }, [clearSession]);

  useEffect(() => {
    restore();
  }, [restore]);

  const startSession = useCallback((data, remember) => {
    tokenStorage.set(data.token, remember);
    setToken(data.token);
    setUser(data.user);
    setStatus('ready');
  }, []);

  const login = useCallback(
    async ({ identifier, password }, remember) =>
      startSession(await authApi.login({ identifier, password }), remember),
    [startSession]
  );

  const register = useCallback(
    async (form) => startSession(await authApi.register(form), true),
    [startSession]
  );

  const logout = useCallback(async () => {
    try {
      if (token) await authApi.logout(token);
    } catch {
    } finally {
      clearSession();
    }
  }, [token, clearSession]);

  const value = useMemo(
    () => ({ user, token, status, login, register, logout, restore, clearSession }),
    [user, token, status, login, register, logout, restore, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api.js';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setLoading(false); return; }
    authAPI.getMe().then(r => setUser(r.user)).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
  }, []);

  const login      = useCallback(async (email, pw) => { const r = await authAPI.login({ email, password: pw }); localStorage.setItem('token', r.token); setUser(r.user); return r; }, []);
  const register   = useCallback(async (name, email, pw) => { const r = await authAPI.register({ name, email, password: pw }); localStorage.setItem('token', r.token); setUser(r.user); return r; }, []);
  const logout     = useCallback(() => { localStorage.removeItem('token'); setUser(null); }, []);
  const refresh    = useCallback(() => authAPI.getMe().then(r => setUser(r.user)), []);
  const updateUser = useCallback(async (data) => { const r = await authAPI.update(data); setUser(r.user); return r; }, []);

  return <Ctx.Provider value={{ user, loading, login, register, logout, refresh, setUser, updateUser }}>{children}</Ctx.Provider>;
}

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth outside AuthProvider');
  return c;
};

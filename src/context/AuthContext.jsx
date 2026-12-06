import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('sahulat_user'));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sahulat_token'));
  const [user, setUser] = useState(readUser);
  const [booting, setBooting] = useState(!!localStorage.getItem('sahulat_token'));

  const persist = (nextToken, nextUser) => {
    localStorage.setItem('sahulat_token', nextToken);
    localStorage.setItem('sahulat_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    persist(data.token, data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('sahulat_token');
    localStorage.removeItem('sahulat_user');
    setToken(null);
    setUser(null);
  };

  // Refresh profile (wallet balance etc.) from the server.
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      const fresh = data.user || data;
      localStorage.setItem('sahulat_user', JSON.stringify(fresh));
      setUser(fresh);
      return fresh;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setBooting(false);
      return;
    }
    refreshUser().finally(() => setBooting(false));
  }, [token, refreshUser]);

  return (
    <AuthContext.Provider value={{ token, user, booting, login, register, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

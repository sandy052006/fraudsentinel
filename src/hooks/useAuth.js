import { useState, useCallback } from 'react';

const TOKEN_KEY = 'taskflow_token';
const USER_KEY = 'taskflow_user';

export function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [username, setUsername] = useState(() => localStorage.getItem(USER_KEY));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const persist = (tok, user) => {
    localStorage.setItem(TOKEN_KEY, tok);
    localStorage.setItem(USER_KEY, user);
    setToken(tok);
    setUsername(user);
  };

  const register = useCallback(async (uname, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: uname, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      persist(data.token, data.username);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (uname, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: uname, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      persist(data.token, data.username);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUsername(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    token,
    username,
    isAuthenticated: !!token,
    loading,
    error,
    login,
    register,
    logout,
    clearError,
  };
}

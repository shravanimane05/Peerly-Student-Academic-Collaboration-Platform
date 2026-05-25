import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      setLoading(false);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const res = await API.post('/users/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token);
    // Fetch full profile immediately so all fields (prn, phone, dept, etc.) are available
    try {
      const profile = await API.get('/users/profile', {
        headers: { Authorization: `Bearer ${res.data.token}` },
      });
      localStorage.setItem('user', JSON.stringify(profile.data));
      setUser(profile.data);
    } catch {
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await API.get('/users/profile');
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
    } catch { /* token expired or network error — leave state as-is */ }
  };

  const register = async (userData) => {
    await API.post('/users/register', userData);
  };

  const logout = () => {
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, setUser, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

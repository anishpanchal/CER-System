import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const fetchCurrentUser = async () => {
    try {
      // Warm up CSRF
      await api.getCsrf().catch(() => {});
      const data = await api.getMe();
      if (data.authenticated) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (username, password) => {
    const res = await api.login({ username, password });
    setUser(res.user);
    setMessage({ type: 'success', text: res.message || 'Logged in successfully!' });
    return res.user;
  };

  const signup = async (userData) => {
    const res = await api.signup(userData);
    setUser(res.user);
    setMessage({ type: 'success', text: res.message || 'Account created successfully!' });
    return res.user;
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
    setMessage({ type: 'info', text: 'You have been logged out safely.' });
  };

  const clearMessage = () => setMessage(null);

  const setAppMessage = (type, text) => {
    setMessage({ type, text });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        message,
        login,
        signup,
        logout,
        clearMessage,
        setAppMessage,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

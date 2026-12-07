import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and verify authentication state on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedAccess = localStorage.getItem('ridecare_access_token');
      const storedRefresh = localStorage.getItem('ridecare_refresh_token');
      const storedUser = localStorage.getItem('ridecare_user');

      if (storedAccess && storedUser) {
        setAccessToken(storedAccess);
        setRefreshToken(storedRefresh);
        try {
          setUser(JSON.parse(storedUser));
          // Verify session in background
          const data = await authAPI.getCurrentUser();
          if (data?.user) {
            setUser(data.user);
            localStorage.setItem('ridecare_user', JSON.stringify(data.user));
          }
        } catch (err) {
          console.warn('Session verification failed or token expired:', err);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Login handler
  const login = useCallback(async ({ email, password }) => {
    try {
      const data = await authAPI.login({ email, password });
      const { accessToken: access, refreshToken: refresh, user: loggedUser } = data;

      // Save to localStorage
      localStorage.setItem('ridecare_access_token', access);
      if (refresh) localStorage.setItem('ridecare_refresh_token', refresh);
      localStorage.setItem('ridecare_user', JSON.stringify(loggedUser));

      // Update state
      setAccessToken(access);
      setRefreshToken(refresh || null);
      setUser(loggedUser);

      return { success: true, user: loggedUser };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please check your credentials.';
      return { success: false, error: message };
    }
  }, []);

  // Signup handler
  const signup = useCallback(async ({ name, email, password, role }) => {
    try {
      const data = await authAPI.signup({ name, email, password, role });
      const { accessToken: access, refreshToken: refresh, user: newUser } = data;

      // Save to localStorage
      localStorage.setItem('ridecare_access_token', access);
      if (refresh) localStorage.setItem('ridecare_refresh_token', refresh);
      localStorage.setItem('ridecare_user', JSON.stringify(newUser));

      // Update state
      setAccessToken(access);
      setRefreshToken(refresh || null);
      setUser(newUser);

      return { success: true, user: newUser };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please check your details.';
      return { success: false, error: message };
    }
  }, []);

  // Logout handler
  const logout = useCallback(() => {
    localStorage.removeItem('ridecare_access_token');
    localStorage.removeItem('ridecare_refresh_token');
    localStorage.removeItem('ridecare_user');
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
  }, []);

  const value = {
    user,
    accessToken,
    refreshToken,
    role: user?.role || null,
    isAuthenticated: !!accessToken && !!user,
    loading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

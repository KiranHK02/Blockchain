import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // 🔹 Verify stored token and restore user session
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const storedUser = JSON.parse(localStorage.getItem('userData'));
        if (storedUser) {
          setUser(storedUser);
        } else {
          logout();
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  // 🔹 FIXED LOGIN FUNCTION
  const login = async (credentials) => {
    try {
      console.log('🔄 Login attempt with:', {
        email: credentials.email,
        role: credentials.role,
        hasPrivateKey: !!credentials.privateKey,
        hasGovernmentId: !!credentials.governmentId
      });

      const response = await authAPI.login(credentials);
      console.log('📡 Login response:', response);

      // ✅ Check response structure properly
      if (response.data && response.data.success) {
        const { token, role, email, governmentId, userData } = response.data;

        console.log('✅ Login successful:', { email, role, token: token ? 'YES' : 'NO' });

        if (!token) {
          throw new Error('No token received from server');
        }

        // Store in localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('userData', JSON.stringify({
          email,
          role,
          governmentId,
          ...userData
        }));

        // Update React state
        setToken(token);
        setUser({ email, role, governmentId, ...userData });

        return { success: true };
      } else {
        // ❌ Handle backend error
        const errorMessage = response.data?.message || 'Login failed - no success flag';
        console.error('❌ Login failed:', errorMessage);
        return {
          success: false,
          message: errorMessage
        };
      }
    } catch (error) {
      console.error('🚨 Login error:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Login failed. Please check your credentials.';
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  // 🔹 Logout and clear local storage
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setToken(null);
    setUser(null);
  };

  // 🔹 Context value for app-wide access
  const value = {
    user,
    token,
    login,
    logout,
    loading,
    isAuthenticated: !!token,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

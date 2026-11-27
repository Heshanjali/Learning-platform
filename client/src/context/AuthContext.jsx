import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('lp_token');
    if (!token) {
      setUser(null);
      setPermissions([]);
      setLoading(false);
      return;
    }

    try {
      const response = await authApi.getMe();
      setUser(response.data.user);
      setPermissions(response.data.permissions || []);
    } catch {
      localStorage.removeItem('lp_token');
      setUser(null);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    const { token, user: loggedInUser, permissions: userPerms } = response.data;
    localStorage.setItem('lp_token', token);
    setUser(loggedInUser);
    setPermissions(userPerms || []);
    return loggedInUser;
  };

  const register = async (payload) => {
    const response = await authApi.register(payload);
    const { token, user: newUser, permissions: userPerms } = response.data;
    localStorage.setItem('lp_token', token);
    setUser(newUser);
    setPermissions(userPerms || []);
    return newUser;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local state even if API logout fails
    } finally {
      localStorage.removeItem('lp_token');
      setUser(null);
      setPermissions([]);
    }
  };

  const updateLocalUser = (nextUser, nextPermissions) => {
    setUser(nextUser);
    if (nextPermissions) {
      setPermissions(nextPermissions);
    }
  };

  const hasPermission = useCallback(
    (permission) => permissions.includes(permission),
    [permissions]
  );

  const value = useMemo(
    () => ({
      user,
      permissions,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isInstructor: user?.role === 'instructor',
      isStudent: user?.role === 'student',
      hasPermission,
      login,
      register,
      logout,
      refreshSession: loadSession,
      updateLocalUser,
    }),
    [user, permissions, loading, hasPermission, loadSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};

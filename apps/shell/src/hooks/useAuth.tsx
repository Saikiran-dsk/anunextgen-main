import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  tenantId: string | null;
  userId: string | null;
  role: string | null;
  isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
  login: (token: string, refreshToken: string, tenantId: string, role: string, userId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>(() => {
    const token = localStorage.getItem('auth_token');
    const refreshToken = localStorage.getItem('auth_refresh_token');
    const tenantId = localStorage.getItem('tenant_id');
    const userId = localStorage.getItem('user_id');
    const role = localStorage.getItem('user_role');
    return {
      token,
      refreshToken,
      tenantId,
      userId,
      role,
      isAuthenticated: !!token,
    };
  });

  const login = useCallback((token: string, refreshToken: string, tenantId: string, role: string, userId: string) => {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_refresh_token', refreshToken);
    localStorage.setItem('tenant_id', tenantId);
    localStorage.setItem('user_id', userId);
    localStorage.setItem('user_role', role);
    setAuth({
      token,
      refreshToken,
      tenantId,
      userId,
      role,
      isAuthenticated: true,
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_refresh_token');
    localStorage.removeItem('tenant_id');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_role');
    setAuth({
      token: null,
      refreshToken: null,
      tenantId: null,
      userId: null,
      role: null,
      isAuthenticated: false,
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  // Robust fallback for Module Federation: if context is missing, use localStorage directly
  if (context === undefined) {
    const token = localStorage.getItem('auth_token');
    const tenantId = localStorage.getItem('tenant_id');
    const userId = localStorage.getItem('user_id');
    const role = localStorage.getItem('user_role');
    return {
      token,
      tenantId,
      userId,
      role,
      isAuthenticated: !!token,
      login: () => {},
      logout: () => {}
    };
  }
  return context;
};

import { useState, useCallback } from 'react';

interface AuthState {
  token: string | null;
  tenantId: string | null;
  userId: string | null;
  role: string | null;
  isAuthenticated: boolean;
}

export const useAuth = () => {
  const [auth] = useState<AuthState>(() => {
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
    };
  });

  const login = useCallback(() => {}, []);
  const logout = useCallback(() => {}, []);

  return { ...auth, login, logout };
};

// ============================================================================
// AuthContext.jsx
//
// Holds the logged-in user's token + basic identity in React state, and
// mirrors it to localStorage so a page refresh doesn't log you out. Every
// component that needs to know "who is logged in" or needs to call an
// authenticated API endpoint should use the `useAuth()` hook exported below
// instead of reaching into localStorage directly.
//
// This intentionally stores the *whole* login response (token + user +
// member), not just the raw JWT -- the token alone doesn't contain a
// display name (see backend/src/services/authService.js's comment on why
// the JWT payload is kept thin), so we need the rest of the response to
// show "logged in as ___" without an extra API call on every page load.
// ============================================================================

import { createContext, useCallback, useContext, useState } from 'react';
import * as authApi from '../api/auth';

const STORAGE_KEY = 'persona_auth';

const AuthContext = createContext(null);

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    // Corrupt or missing localStorage data just means "not logged in" --
    // no need to crash the app over it.
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth);

  const login = useCallback(async (userId) => {
    const result = await authApi.login(userId); // { token, user, member }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    setAuth(result);
    return result;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  }, []);

  const value = {
    token: auth?.token ?? null,
    user: auth?.user ?? null,
    member: auth?.member ?? null,
    isAuthenticated: Boolean(auth?.token),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Convenience hook -- throws a clear error if someone forgets to render
// <AuthProvider> above whatever calls this, rather than silently returning
// undefined and failing somewhere confusing later.
//
// Co-locating a context's Provider with its `use*` hook is the standard
// React pattern; splitting them into separate files just for Fast Refresh
// purity would make the two harder to find together.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth() must be called inside an <AuthProvider>.');
  }
  return context;
}

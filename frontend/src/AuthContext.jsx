import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const storageKey = 'swiftparcel-session';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey));
    } catch {
      return null;
    }
  });

  function login({ customer, token }) {
    const nextSession = { customer, token, role: customer.role };
    sessionStorage.setItem(storageKey, JSON.stringify(nextSession));
    setSession(nextSession);
  }

  const logout = useCallback(() => {
    sessionStorage.removeItem(storageKey);
    setSession(null);
  }, []);

  return <AuthContext.Provider value={{ customer: null, token: null, role: null, ...session, login, logout }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

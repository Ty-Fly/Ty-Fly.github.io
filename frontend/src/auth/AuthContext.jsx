import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth.js";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);           
  const [authStatus, setAuthStatus] = useState("loading");

  useEffect(() => {
    const c = new AbortController();

    async function load() {
      try {
        const current = await authApi.getMe(c.signal);
        if (c.signal.aborted) return;
        setUser(current);
      } catch (error) {
        if (c.signal.aborted) return;
        if (error.status !== 401) {              
          console.error("Aanmeldstatus ophalen mislukt", error);
        }
        setUser(null);
      }
      setAuthStatus("ready");
    }

    load();
    return () => c.abort();
  }, []);

  async function login(credentials) {
    await authApi.login(credentials);         
    setUser(await authApi.getMe());          
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      setUser(null);                        
    }
  }

  const canEdit = user?.roles.some(role => ["Editor", "Admin"].includes(role)) ?? false;

  return (
    <AuthContext.Provider value={{ user, authStatus, canEdit, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
import React, { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());
  const [showWelcome, setShowWelcome] = useState(false); // true only right after a fresh login

  useEffect(() => {
    if (!getToken()) return;
    api.me().then((r) => setUser(r.user)).catch(() => setToken(null)).finally(() => setLoading(false));
  }, []);

  const login = async (email, password, panel = "user") => {
    const r = await api.login({ email, password, panel });
    setToken(r.token);
    setUser(r.user);
    setShowWelcome(true);
  };

  // Registering does NOT log the person in: they are sent to the login page.
  const register = async (name, email, password) => {
    await api.register({ name, email, password });
    setToken(null);
  };

  const logout = () => { setToken(null); setUser(null); setShowWelcome(false); };
  const dismissWelcome = () => setShowWelcome(false);

  return (
    <AuthContext.Provider value={{ user, loading, showWelcome, dismissWelcome, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

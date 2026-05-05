import React, { useState, useEffect, createContext, useContext } from 'react';
import { getUser } from '../utils/storage';
import { login as loginService, logout as logoutService, register as registerService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser().then((u) => { setUser(u); setLoading(false); });
  }, []);

  async function login(email, senha) {
    const u = await loginService(email, senha);
    setUser(u);
    return u;
  }

  async function register(nome, nomeBarbearia, email, senha, telefone) {
    const u = await registerService(nome, nomeBarbearia, email, senha, telefone);
    setUser(u);
    return u;
  }

  async function logout() {
    await logoutService();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

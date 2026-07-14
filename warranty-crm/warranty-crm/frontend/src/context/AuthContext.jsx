import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { authApi } from "../api/resources";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("warranty_crm_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [tenant, setTenant] = useState(() => {
    const raw = localStorage.getItem("warranty_crm_tenant");
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  const persist = useCallback((token, user, tenant) => {
    localStorage.setItem("warranty_crm_token", token);
    localStorage.setItem("warranty_crm_user", JSON.stringify(user));
    localStorage.setItem("warranty_crm_tenant", JSON.stringify(tenant));
    setUser(user);
    setTenant(tenant);
  }, []);

  const login = useCallback(
    async (companySlug, email, password) => {
      const { data } = await authApi.login({ companySlug, email, password });
      persist(data.token, data.user, data.tenant);
      return data;
    },
    [persist]
  );

  const register = useCallback(
    async (companyName, name, email, password) => {
      const { data } = await authApi.register({ companyName, name, email, password });
      persist(data.token, data.user, data.tenant);
      return data;
    },
    [persist]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("warranty_crm_token");
    localStorage.removeItem("warranty_crm_user");
    localStorage.removeItem("warranty_crm_tenant");
    setUser(null);
    setTenant(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("warranty_crm_token");
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then(({ data }) => {
        setUser(data.user);
        setTenant(data.tenant);
      })
      .catch(() => logout())
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ user, tenant, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

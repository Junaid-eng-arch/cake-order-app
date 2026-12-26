import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem("cake_admin_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("cake_admin_token"));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("cake_admin_token")));

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get("/auth/me");
        const userObj = data.user || data.admin;
        setAdmin(userObj);
        localStorage.setItem("cake_admin_user", JSON.stringify(userObj));
      } catch {
        localStorage.removeItem("cake_admin_token");
        localStorage.removeItem("cake_admin_user");
        setToken(null);
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [token]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    const userObj = data.user || data.admin;
    localStorage.setItem("cake_admin_token", data.token);
    localStorage.setItem("cake_admin_user", JSON.stringify(userObj));
    setToken(data.token);
    setAdmin(userObj);
    return userObj;
  };

  const logout = () => {
    localStorage.removeItem("cake_admin_token");
    localStorage.removeItem("cake_admin_user");
    setToken(null);
    setAdmin(null);
  };

  const role = admin?.role || (admin ? "super_admin" : null);
  const isSuperAdmin = role === "super_admin";
  const isShopAdmin = role === "shop_admin";
  const shopBranch = admin?.branch || null;

  return (
    <AuthContext.Provider
      value={{
        admin,
        user: admin,
        role,
        isSuperAdmin,
        isShopAdmin,
        shopBranch,
        token,
        loading,
        isAuthenticated: Boolean(token && admin),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import api from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("toonify_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("toonify_token");
    if (!token || user) return;
    setLoadingProfile(true);
    api
      .get("/auth/profile")
      .then((response) => setSession(token, response.data.user))
      .catch(() => logout())
      .finally(() => setLoadingProfile(false));
  }, []);

  const setSession = (token, nextUser) => {
    localStorage.setItem("toonify_token", token);
    localStorage.setItem("toonify_user", JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    setSession(response.data.token, response.data.user);
    return response.data.user;
  };

  const signup = async (payload) => {
    const response = await api.post("/auth/signup", payload);
    setSession(response.data.token, response.data.user);
    return response.data.user;
  };

  const logout = () => {
    localStorage.removeItem("toonify_token");
    localStorage.removeItem("toonify_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, login, signup, logout, loadingProfile }), [user, loadingProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

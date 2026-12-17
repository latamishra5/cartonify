import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { account, ID, isAppwriteConfigured } from "../api/appwrite.js";

const AuthContext = createContext(null);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeUser(appwriteUser) {
  if (!appwriteUser) return null;
  return {
    id: appwriteUser.$id,
    name: appwriteUser.name || appwriteUser.email?.split("@")[0] || "Toonify User",
    email: appwriteUser.email
  };
}

function validateAuthInput({ name, email, password, requireName = false }) {
  if (requireName && (!name || name.trim().length < 2)) {
    throw new Error("Please enter your name (at least 2 characters).");
  }
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    throw new Error("Please enter a valid email address.");
  }
  if (!password || password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    if (!isAppwriteConfigured()) {
      setLoadingProfile(false);
      return;
    }

    account
      .get()
      .then((current) => setUser(normalizeUser(current)))
      .catch(() => setUser(null))
      .finally(() => setLoadingProfile(false));
  }, []);

  const login = async (email, password) => {
    if (!isAppwriteConfigured()) {
      throw new Error("Appwrite Project ID is missing. Set VITE_APPWRITE_PROJECT_ID in frontend/.env.");
    }
    validateAuthInput({ email, password });

    try {
      await account.createEmailPasswordSession(email.trim(), password);
    } catch (err) {
      if (err?.type !== "user_session_already_exists") {
        throw err;
      }
    }

    const current = await account.get();
    const normalized = normalizeUser(current);
    setUser(normalized);
    return normalized;
  };

  const signup = async ({ name, email, password }) => {
    if (!isAppwriteConfigured()) {
      throw new Error("Appwrite Project ID is missing. Set VITE_APPWRITE_PROJECT_ID in frontend/.env.");
    }
    validateAuthInput({ name, email, password, requireName: true });

    await account.create(ID.unique(), email.trim(), password, name.trim());
    await account.createEmailPasswordSession(email.trim(), password);

    const current = await account.get();
    const normalized = normalizeUser(current);
    setUser(normalized);
    return normalized;
  };

  const logout = async () => {
    try {
      await account.deleteSession("current");
    } catch {
      // Ignore if session is already cleared on the server.
    } finally {
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({ user, login, signup, logout, loadingProfile }),
    [user, loadingProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  clearAuthStorage,
  getStoredToken,
  setStoredProfileId,
  setStoredToken,
} from "@/services/apiClient";
import { authService } from "@/services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await authService.getMe(existingToken);
      setToken(existingToken);
      setUser(data.user);
      if (data.activeProfile?._id) {
        setStoredProfileId(data.activeProfile._id);
      }
      return data;
    } catch {
      clearAuthStorage();
      setUser(null);
      setToken(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const existingToken = getStoredToken();
    if (!existingToken) {
      Promise.resolve().then(() => {
        if (active) setLoading(false);
      });
      return () => {
        active = false;
      };
    }

    authService
      .getMe(existingToken)
      .then((data) => {
        if (!active) return;
        setToken(existingToken);
        setUser(data.user);
        if (data.activeProfile?._id) {
          setStoredProfileId(data.activeProfile._id);
        }
      })
      .catch(() => {
        if (!active) return;
        clearAuthStorage();
        setUser(null);
        setToken(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const applyAuthPayload = useCallback((data) => {
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    if (data.activeProfile?._id) {
      setStoredProfileId(data.activeProfile._id);
    }
    return data;
  }, []);

  const register = useCallback(
    async ({ fullName, email, password, preferredMode }) => {
      const data = await authService.register({
        fullName,
        email,
        password,
        preferredMode,
      });
      return applyAuthPayload(data);
    },
    [applyAuthPayload]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const data = await authService.login({ email, password });
      return applyAuthPayload(data);
    },
    [applyAuthPayload]
  );

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await authService.logout();
      }
    } catch {
      // Ignore network errors during sign-out
    } finally {
      clearAuthStorage();
      setUser(null);
      setToken(null);
    }
  }, []);

  const saveOnboarding = useCallback(async (payload) => {
    const data = await authService.saveOnboardingPreferences(payload);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            onboarding: data.onboarding,
            settings: data.settings,
          }
        : prev
    );
    return data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      loading,
      login,
      register,
      logout,
      saveOnboarding,
      refreshSession,
      setUser,
    }),
    [user, token, loading, login, register, logout, saveOnboarding, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ApiError, apiClient, type AuthenticatedUser } from "./apiClient";

interface AuthContextValue {
  readonly user: AuthenticatedUser | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly isDemoMode: boolean;
  readonly login: (email: string, password: string) => Promise<AuthenticatedUser>;
  readonly register: (email: string, password: string) => Promise<AuthenticatedUser>;
  readonly logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const isDemoMode = process.env.NODE_ENV !== "production";

export function AuthProvider({ children }: { readonly children: React.ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(!isDemoMode);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    void apiClient.me().then(
      ({ user: currentUser }) => {
        if (active) setUser(currentUser);
      },
      (requestError: unknown) => {
        if (!active) return;
        if (!(requestError instanceof ApiError && requestError.status === 401)) {
          setError(requestError instanceof Error ? requestError.message : "Unable to check your sign-in.");
        }
      }
    ).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await apiClient.login(email, password);
    setUser(result.user);
    setError(null);
    return result.user;
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const result = await apiClient.register(email, password);
    setUser(result.user);
    setError(null);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await apiClient.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, error, isDemoMode, login, register, logout }),
    [user, isLoading, error, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}

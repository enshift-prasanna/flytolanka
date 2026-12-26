"use client";
import React, { createContext, useContext, useState, useEffect } from "react";

export type AdminRole = "MAIN_ADMIN" | "SUB_ADMIN";

export interface AdminUserInfo {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
}

interface AuthContextType {
  user: string | null;
  adminUser: AdminUserInfo | null;
  role: AdminRole | null;
  isMainAdmin: boolean;
  isSubAdmin: boolean;
  authLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [adminUser, setAdminUser] = useState<AdminUserInfo | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.authenticated && data?.user) {
          setAdminUser(data.user);
        } else {
          setAdminUser(null);
        }
      })
      .catch(() => {
        if (active) setAdminUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success && data.user) {
        setAdminUser(data.user);
        return true;
      } else {
        console.error("Login failed:", data.message);
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore network error on logout
    }
    localStorage.removeItem("adminUser");
    setAdminUser(null);
  };

  const user = adminUser?.username ?? null;
  const role = adminUser?.role ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        adminUser,
        role,
        isMainAdmin: role === "MAIN_ADMIN",
        isSubAdmin: role === "SUB_ADMIN",
        authLoading,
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
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

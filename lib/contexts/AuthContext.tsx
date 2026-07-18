// lib/contexts/AuthContext.tsx
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { whoami, type UserProfile } from "@/lib/api/auth";

interface AuthContextProps {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  isAuthenticated: boolean;
  loading: boolean;
  checkAuth: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const checkAuth = () => {
    const token = Cookies.get("token");
    if (!token) {
      // Defer via a promise callback (rather than setting state synchronously
      // in the effect body) so the update happens in a genuine async
      // continuation, matching the whoami() branch below.
      return Promise.resolve().then(() => {
        setUser(null);
        setLoading(false);
      });
    }
    return whoami()
      .then((result) => {
        setUser(result.data);
        Cookies.set("role", result.data.role, { expires: 7 });
      })
      .catch(() => {
        Cookies.remove("token");
        Cookies.remove("role");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const logout = () => {
    Cookies.remove("token");
    Cookies.remove("role");
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isAuthenticated: !!user,
        loading,
        checkAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

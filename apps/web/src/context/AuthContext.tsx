"use client";

import {
  createContext,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import {
  signOut as authSignOut,
  useSession,
} from "@/lib/auth-client";

type SessionPayload = NonNullable<ReturnType<typeof useSession>["data"]>;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role?: string | null;
  phoneNumber?: string | null;
  whatsappVerified?: boolean | null;
}

export interface AuthContextValue {
  user: AuthUser | null;
  session: SessionPayload["session"] | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isVendor: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = useSession();

  const refreshSession = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const signOut = useCallback(async () => {
    await authSignOut();
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user = (data?.user as AuthUser | undefined) ?? null;
    const session = data?.session ?? null;
    const role = user?.role?.toUpperCase() ?? "";

    return {
      user,
      session,
      isLoading: isPending,
      isAuthenticated: Boolean(user && session),
      isAdmin: role === "ADMIN",
      isVendor: role === "VENDOR",
      refreshSession,
      signOut,
    };
  }, [data, isPending, refreshSession, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

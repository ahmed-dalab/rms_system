"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { fetchSession } from "@/lib/auth/session-api";
import type { AuthContextValue } from "@/lib/auth/session-types";

const AuthContext = createContext<AuthContextValue | null>(null);
type SessionState = Omit<AuthContextValue, "refresh">;

function applySessionResult(
  body: Awaited<ReturnType<typeof fetchSession>>,
): SessionState {
  if (body.ok) {
    return {
      status: "authenticated",
      user: body.user,
      redirectTo: body.redirectTo,
      errorMessage: null,
    };
  }

  if (body.code === "DB_UNAVAILABLE") {
    return {
      status: "db_unavailable",
      user: null,
      redirectTo: null,
      errorMessage: body.error,
    };
  }

  return {
    status: "anonymous",
    user: null,
    redirectTo: null,
    errorMessage:
      body.code === "NO_PROFILE" ? body.error : null,
  };
}

async function loadSession(): Promise<SessionState> {
  try {
    return applySessionResult(await fetchSession());
  } catch {
    return {
      status: "error",
      user: null,
      redirectTo: null,
      errorMessage: "Could not verify session. Check your connection.",
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionState>({
    status: "loading", user: null, redirectTo: null, errorMessage: null,
  });
  const request = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++request.current;
    setSession((prev) => ({ ...prev, status: "loading" }));
    const next = await loadSession();
    if (id === request.current) setSession(next);
  }, []);

  useEffect(() => {
    // The initial request can finish after the user has already signed in.
    const id = ++request.current;
    let disposed = false;
    void loadSession().then((next) => {
      if (!disposed && id === request.current) setSession(next);
    });
    return () => { disposed = true; };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ...session, refresh }),
    [session, refresh],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

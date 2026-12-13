"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState({ status: "loading", user: null });
  const version = useRef(0);
  const path = usePathname();
  const refresh = useCallback(async () => {
    const id = ++version.current;
    try {
      const response = await fetch("/api/laundry?action=me", {
        cache: "no-store",
        credentials: "same-origin",
      });
      let next;
      if (response.status === 401) next = { status: "guest", user: null };
      else {
        const body = await response.json();
        if (!response.ok || !body.success || !body.user)
          throw Error("Session unavailable");
        next = { status: "authenticated", user: body.user };
      }
      if (id === version.current) setSession(next);
    } catch {
      if (id === version.current) setSession({ status: "error", user: null });
    }
  }, []);
  const clear = useCallback(() => {
    ++version.current;
    setSession({ status: "guest", user: null });
  }, []);
  useEffect(() => {
    refresh();
  }, [path, refresh]);
  useEffect(() => {
    const check = () => refresh();
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    const timer = setInterval(check, 60000);
    return () => {
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
      clearInterval(timer);
      ++version.current;
    };
  }, [refresh]);
  return (
    <AuthContext.Provider value={{ ...session, refresh, clear }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  return useContext(AuthContext);
}

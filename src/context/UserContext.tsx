"use client";
import {
  ADMIN_LOGIN_PATH,
  ADMIN_USER_STORAGE_KEY,
  clearAdminSession,
  getAdminTokenCookie,
  onSessionCleared,
  readAuthenticatedUserData,
} from "@/lib/auth/session";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type UserData = {
  token: string;
  uuid: string;
  username: string;
  honereeName: string;
  eventType: string;
  eventDate: string;
  eventDeadLine: string;
};

type LogoutOptions = {
  redirect?: boolean;
  navigate?: (path: string) => void;
};

type UserContextType = {
  user: UserData | null;
  setUser: (user: UserData | null) => void;
  logout: (options?: LogoutOptions) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const hydrated = readAuthenticatedUserData();
      if (hydrated && hydrated.token) {
        setUser({ ...hydrated, token: hydrated.token });
      }
    });

    const unsubscribeClear = onSessionCleared(() => {
      setUser(null);
    });

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === ADMIN_USER_STORAGE_KEY && event.newValue === null) {
        clearAdminSession({ redirect: true });
      } else if (event.key === null) {
        // Evento disparado por localStorage.clear() en otra pestaña
        clearAdminSession({ redirect: true });
      }
    };

    const verifyRouteSession = () => {
      const path = window.location.pathname;
      const isAdmin =
        path === "/gestor-invitaciones/administrador" ||
        path.startsWith("/gestor-invitaciones/administrador/");
      if (isAdmin && (!getAdminTokenCookie() || !readAuthenticatedUserData())) {
        clearAdminSession({ redirect: true });
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("popstate", verifyRouteSession);
    window.addEventListener("pageshow", verifyRouteSession);
    return () => {
      active = false;
      unsubscribeClear();
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("popstate", verifyRouteSession);
      window.removeEventListener("pageshow", verifyRouteSession);
    };
  }, []);

  const logout = useCallback((options?: LogoutOptions) => {
    setUser(null);
    clearAdminSession({
      redirect: options?.redirect ?? true,
      navigate: options?.navigate,
    });
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser debe usarse dentro de <UserProvider>");
  }
  return context;
}

export { ADMIN_LOGIN_PATH };

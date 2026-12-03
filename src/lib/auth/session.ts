import Cookies from "js-cookie";
import { z } from "@/lib/validation/zod-config";

export const ADMIN_TOKEN_COOKIE = "token";
export const ADMIN_USER_STORAGE_KEY = "userData";
export const ADMIN_LOGIN_PATH = "/gestor-invitaciones/login";

export const userDataSchema = z.object({
  token: z.string().trim().min(1).optional(),
  uuid: z.string().trim().min(1),
  username: z.string().trim().min(1),
  honereeName: z.string().optional().default(""),
  eventType: z.string().optional().default(""),
  eventDate: z.string().optional().default(""),
  eventDeadLine: z.string().optional().default(""),
});

export type StoredUserData = z.infer<typeof userDataSchema>;

type SessionClearListener = () => void;

const clearListeners = new Set<SessionClearListener>();
const persistListeners = new Set<SessionClearListener>();
let sessionEpoch = 0;
let redirectInProgress = false;
let lastRawUserData: string | null | undefined = undefined;
let lastParsedUserData: StoredUserData | null = null;

export function getSessionEpoch(): number {
  return sessionEpoch;
}

export function onSessionCleared(listener: SessionClearListener): () => void {
  clearListeners.add(listener);
  return () => {
    clearListeners.delete(listener);
  };
}

export function onSessionPersisted(listener: SessionClearListener): () => void {
  persistListeners.add(listener);
  return () => {
    persistListeners.delete(listener);
  };
}

export function getCachedStoredUserDataSnapshot(): StoredUserData | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(ADMIN_USER_STORAGE_KEY);
  } catch {
    lastRawUserData = null;
    lastParsedUserData = null;
    return null;
  }
  if (raw === lastRawUserData) {
    return lastParsedUserData;
  }
  const parsed = readStoredUserData();
  try {
    lastRawUserData = localStorage.getItem(ADMIN_USER_STORAGE_KEY);
  } catch {
    lastRawUserData = null;
  }
  lastParsedUserData = parsed;
  return parsed;
}

export function getAdminTokenCookie(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const value = Cookies.get(ADMIN_TOKEN_COOKIE)?.trim();
    return value && value.length > 0 ? value : undefined;
  } catch {
    return undefined;
  }
}

export function setAdminTokenCookie(token: string): void {
  if (typeof window === "undefined") return;
  const trimmed = token.trim();
  if (!trimmed) return;
  const isHttps = window.location?.protocol === "https:";
  try {
    Cookies.set(ADMIN_TOKEN_COOKIE, trimmed, {
      expires: 7,
      path: "/",
      sameSite: "lax",
      ...(isHttps ? { secure: true } : {}),
    });
  } catch {
    // Ignora errores de escritura de cookie en entornos restringidos
  }
}

export function removeAdminTokenCookie(): void {
  if (typeof window === "undefined") return;
  try {
    Cookies.remove(ADMIN_TOKEN_COOKIE, { path: "/" });
    Cookies.remove(ADMIN_TOKEN_COOKIE);
  } catch {
    // Ignora errores de eliminación de cookie
  }
}

export function removeStoredUserData(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ADMIN_USER_STORAGE_KEY);
  } catch {
    // Ignora errores de almacenamiento (p. ej. modo privado restringido)
  }
}

export function readStoredUserData(): StoredUserData | null {
  if (typeof window === "undefined") return null;

  let raw: string | null = null;
  try {
    raw = localStorage.getItem(ADMIN_USER_STORAGE_KEY);
  } catch {
    return null;
  }

  if (!raw || raw.trim().length === 0) {
    if (raw !== null) {
      removeStoredUserData();
    }
    return null;
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    removeStoredUserData();
    return null;
  }

  if (
    typeof parsedJson !== "object" ||
    parsedJson === null ||
    Array.isArray(parsedJson)
  ) {
    removeStoredUserData();
    return null;
  }

  const validated = userDataSchema.safeParse(parsedJson);
  if (!validated.success) {
    removeStoredUserData();
    return null;
  }

  return validated.data;
}

export function readAuthenticatedUserData(): StoredUserData | null {
  const token = getAdminTokenCookie();
  if (!token) {
    return null;
  }
  return readStoredUserData();
}

export function persistAdminSession(userData: StoredUserData): number {
  sessionEpoch += 1;
  redirectInProgress = false;

  if (userData.token) {
    setAdminTokenCookie(userData.token);
  }

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ADMIN_USER_STORAGE_KEY, JSON.stringify(userData));
    } catch {
      // Ignora fallo de cuota/almacenamiento sin romper el flujo en memoria
    }
  }

  lastRawUserData = undefined;
  for (const listener of persistListeners) {
    try {
      listener();
    } catch {
      // Ignora errores de suscriptores
    }
  }

  return sessionEpoch;
}

export function clearAdminSession(options?: {
  redirect?: boolean;
  navigate?: (path: string) => void;
}): void {
  // Incrementa la época de sesión antes de limpiar para invalidar respuestas HTTP tardías
  sessionEpoch += 1;
  lastRawUserData = undefined;
  lastParsedUserData = null;
  removeAdminTokenCookie();
  removeStoredUserData();

  for (const listener of clearListeners) {
    try {
      listener();
    } catch {
      // No propagar errores de suscriptores al flujo de logout
    }
  }

  if (options?.redirect && typeof window !== "undefined") {
    if (window.location.pathname === ADMIN_LOGIN_PATH) {
      return;
    }
    if (redirectInProgress) {
      return;
    }
    redirectInProgress = true;

    if (options.navigate) {
      options.navigate(ADMIN_LOGIN_PATH);
    } else if (typeof window.location.replace === "function") {
      try {
        window.location.replace(ADMIN_LOGIN_PATH);
      } catch {
        // jsdom puede lanzar not implemented en navigation si no se mockea
      }
    }
  }
}

export function resetSessionStateForTests(): void {
  sessionEpoch = 0;
  redirectInProgress = false;
  lastRawUserData = undefined;
  lastParsedUserData = null;
  clearListeners.clear();
  persistListeners.clear();
}

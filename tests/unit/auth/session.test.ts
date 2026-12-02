import { act, renderHook, waitFor } from "@testing-library/react";
import axios, { AxiosError } from "axios";
import Cookies from "js-cookie";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserProvider, useUser } from "@/context/UserContext";
import { useUserData } from "@/hooks/useProvider";
import api from "@/lib/api";
import {
  clearAdminSession,
  getSessionEpoch,
  persistAdminSession,
  readStoredUserData,
  resetSessionStateForTests,
} from "@/lib/auth/session";
import { syntheticUser } from "../../fixtures/synthetic-data";

describe("Gestión centralizada de sesión, logout, almacenamiento seguro y cliente HTTP", () => {
  beforeEach(() => {
    resetSessionStateForTests();
    localStorage.clear();
    Cookies.remove("token", { path: "/" });
    Cookies.remove("token");
    vi.restoreAllMocks();
  });

  it("[DIAG-003] logout() elimina la cookie 'token', limpia localStorage/UserContext y preserva claves ajenas", () => {
    localStorage.setItem("unrelated_invitation_cache", "keep-me");
    persistAdminSession(syntheticUser);

    const navigateSpy = vi.fn();
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(UserProvider, null, children);

    const { result } = renderHook(() => useUser(), { wrapper });

    expect(Cookies.get("token")).toBe(syntheticUser.token);
    expect(localStorage.getItem("userData")).not.toBeNull();

    act(() => {
      result.current.logout({ navigate: navigateSpy });
      // Llamada repetida consecutiva no debe fallar ni duplicar navegación
      result.current.logout({ navigate: navigateSpy });
    });

    expect(result.current.user).toBeNull();
    expect(Cookies.get("token")).toBeUndefined();
    expect(localStorage.getItem("userData")).toBeNull();
    expect(localStorage.getItem("unrelated_invitation_cache")).toBe("keep-me");
    expect(navigateSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith("/gestor-invitaciones/login");
  });

  it("[DIAG-011] useUserData y readStoredUserData manejan JSON corrupto o estructura inválida sin lanzar excepción y limpian userData", () => {
    const invalidPayloads = [
      "{json-corrupto",
      "",
      "null",
      "[]",
      JSON.stringify({ username: "sin-uuid" }),
      JSON.stringify({ uuid: 123, username: "tipo-invalido" }),
    ];

    for (const payload of invalidPayloads) {
      localStorage.setItem("userData", payload);
      localStorage.setItem("unrelated_key", "safe");

      expect(() => {
        const { result } = renderHook(() => useUserData());
        expect(result.current).toBeNull();
      }).not.toThrow();

      expect(localStorage.getItem("userData")).toBeNull();
      expect(localStorage.getItem("unrelated_key")).toBe("safe");
    }
  });

  it("readStoredUserData maneja errores de acceso a localStorage (SecurityError) de forma segura", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });

    expect(readStoredUserData()).toBeNull();
  });

  it("api inyecta Authorization desde cookie, maneja 401 limpiando sesión y no cierra sesión ante 403/500/red", async () => {
    persistAdminSession(syntheticUser);

    // 1. Petición exitosa con Authorization
    api.defaults.adapter = async (config) => {
      expect(config.headers.Authorization).toBe(syntheticUser.token);
      return {
        data: { ok: true },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };

    const okRes = await api.get("/api/guests/invitation/evt-1");
    expect(okRes.status).toBe(200);

    // 2. HTTP 403 NO cierra sesión
    api.defaults.adapter = async (config) => {
      throw new AxiosError(
        "Forbidden",
        "ERR_BAD_REQUEST",
        config,
        null,
        { status: 403, statusText: "Forbidden", data: {}, headers: {}, config }
      );
    };
    await expect(api.get("/api/guests/invitation/evt-1")).rejects.toThrow();
    expect(Cookies.get("token")).toBe(syntheticUser.token);
    expect(localStorage.getItem("userData")).not.toBeNull();

    // 3. HTTP 500 NO cierra sesión
    api.defaults.adapter = async (config) => {
      throw new AxiosError(
        "Server Error",
        "ERR_BAD_RESPONSE",
        config,
        null,
        { status: 500, statusText: "Server Error", data: {}, headers: {}, config }
      );
    };
    await expect(api.get("/api/guests/invitation/evt-1")).rejects.toThrow();
    expect(Cookies.get("token")).toBe(syntheticUser.token);

    // 4. HTTP 401 SÍ invalida la sesión local
    api.defaults.adapter = async (config) => {
      throw new AxiosError(
        "Unauthorized",
        "ERR_BAD_REQUEST",
        config,
        null,
        { status: 401, statusText: "Unauthorized", data: {}, headers: {}, config }
      );
    };
    await expect(api.get("/api/guests/invitation/evt-1")).rejects.toThrow();
    expect(Cookies.get("token")).toBeUndefined();
    expect(localStorage.getItem("userData")).toBeNull();
  });

  it("descarta respuestas HTTP tardías si el usuario cerró sesión antes de completarse", async () => {
    persistAdminSession(syntheticUser);
    const epochBefore = getSessionEpoch();

    api.defaults.adapter = async (config) => {
      // Simula cierre de sesión mientras la petición está en vuelo
      clearAdminSession({ redirect: false });
      return {
        data: { data: { guestList: [{ id: "1" }] } },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    };

    await expect(api.get("/api/guests/invitation/evt-1")).rejects.toThrow(
      "Sesión invalidada durante la solicitud."
    );
    expect(getSessionEpoch()).toBeGreaterThan(epochBefore);
    expect(Cookies.get("token")).toBeUndefined();
    expect(localStorage.getItem("userData")).toBeNull();
    expect(axios.isAxiosError(new Error("x"))).toBe(false);
  });

  it("UserProvider hidrata sesión válida y limpia cuando se dispara evento storage entre pestañas", async () => {
    persistAdminSession(syntheticUser);

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(UserProvider, null, children);

    const { result } = renderHook(() => useUser(), { wrapper });

    await waitFor(() => {
      expect(result.current.user?.uuid).toBe(syntheticUser.uuid);
    });

    act(() => {
      localStorage.removeItem("userData");
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "userData",
          newValue: null,
        })
      );
    });

    await waitFor(() => {
      expect(result.current.user).toBeNull();
    });
    expect(Cookies.get("token")).toBeUndefined();
  });
});

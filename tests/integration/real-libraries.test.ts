import { zodResolver } from "@hookform/resolvers/zod";
import { act, renderHook, waitFor } from "@testing-library/react";
import axios from "axios";
import Cookies from "js-cookie";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { useForm } from "react-hook-form";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

describe("Integración real: Axios, js-cookie y Zod (sin mocks)", () => {
  describe("H.1 Axios real contra servidor HTTP local", () => {
    let server: http.Server;
    let baseURL: string;

    beforeAll(async () => {
      server = http.createServer((req, res) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Headers", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
        if (req.method === "OPTIONS") {
          res.writeHead(204);
          res.end();
          return;
        }
        if (req.url === "/api/ok" && req.method === "GET") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              ok: true,
              authHeader: req.headers.authorization ?? null,
            })
          );
          return;
        }

        if (req.url === "/api/echo" && req.method === "POST") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          });
          req.on("end", () => {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ received: JSON.parse(body || "{}") }));
          });
          return;
        }

        if (req.url === "/api/slow") {
          setTimeout(() => {
            if (!res.writableEnded) {
              res.writeHead(200);
              res.end("late");
            }
          }, 250);
          return;
        }

        const statusMatch = req.url?.match(/^\/api\/status\/(\d{3})$/);
        if (statusMatch) {
          const code = Number(statusMatch[1]);
          res.writeHead(code, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ status: code, error: `HTTP ${code}` }));
          return;
        }

        res.writeHead(404);
        res.end();
      });

      await new Promise<void>((resolve) => {
        server.listen(0, "127.0.0.1", () => resolve());
      });
      const addr = server.address() as AddressInfo;
      baseURL = `http://127.0.0.1:${addr.port}`;
    });

    afterAll(async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    });

    it("ejecuta GET real con cabecera Authorization y procesa JSON", async () => {
      const client = axios.create({ baseURL });
      const res = await client.get("/api/ok", {
        headers: { Authorization: "synthetic-bearer-token" },
      });

      expect(res.status).toBe(200);
      expect(res.data).toEqual({
        ok: true,
        authHeader: "synthetic-bearer-token",
      });
    });

    it("ejecuta POST real con cuerpo JSON", async () => {
      const client = axios.create({ baseURL });
      const payload = { adultsNo: 2, kidsNo: 1, message: "Presentes" };
      const res = await client.post("/api/echo", payload);

      expect(res.status).toBe(200);
      expect(res.data.received).toEqual(payload);
    });

    it.each([400, 401, 403, 429, 500])(
      "rechaza y clasifica HTTP %i como AxiosError real",
      async (statusCode) => {
        const client = axios.create({ baseURL });
        let caught: unknown;
        try {
          await client.get(`/api/status/${statusCode}`);
        } catch (err) {
          caught = err;
        }

        expect(axios.isAxiosError(caught)).toBe(true);
        if (axios.isAxiosError(caught)) {
          expect(caught.response?.status).toBe(statusCode);
        }
      }
    );

    it("detecta fallo de conexión real como AxiosError", async () => {
      const unusedPortClient = axios.create({
        baseURL: "http://127.0.0.1:1",
      });

      let caught: unknown;
      try {
        await unusedPortClient.get("/api/ok");
      } catch (err) {
        caught = err;
      }

      expect(axios.isAxiosError(caught)).toBe(true);
    });

    it("aplica timeout real y produce ECONNABORTED", async () => {
      const client = axios.create({ baseURL, timeout: 40 });

      let caught: unknown;
      try {
        await client.get("/api/slow");
      } catch (err) {
        caught = err;
      }

      expect(axios.isAxiosError(caught)).toBe(true);
      if (axios.isAxiosError(caught)) {
        expect(caught.code).toBe("ECONNABORTED");
      }
    });
  });

  describe("H.2 js-cookie real", () => {
    it("crea, lee, actualiza, soporta caracteres especiales y elimina cookies", () => {
      Cookies.set("synth_cookie", "valor-inicial", { expires: 7, path: "/" });
      expect(Cookies.get("synth_cookie")).toBe("valor-inicial");

      const special = "a=b;c%20d&ñáé!@";
      Cookies.set("synth_cookie", special, { path: "/" });
      expect(Cookies.get("synth_cookie")).toBe(special);

      Cookies.remove("synth_cookie", { path: "/" });
      expect(Cookies.get("synth_cookie")).toBeUndefined();
    });
  });

  describe("H.3 Zod real + @hookform/resolvers + React Hook Form", () => {
    const loginSchema = z.object({
      username: z
        .string()
        .min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
      password: z.string().min(4),
    });

    it("valida casos válidos, límites exactos, vacíos y tipos incorrectos", () => {
      expect(
        loginSchema.safeParse({ username: "abc", password: "1234" }).success
      ).toBe(true);

      const tooShortUser = loginSchema.safeParse({
        username: "ab",
        password: "1234",
      });
      expect(tooShortUser.success).toBe(false);
      if (!tooShortUser.success) {
        expect(tooShortUser.error.issues[0].message).toBe(
          "El nombre de usuario debe tener al menos 3 caracteres"
        );
      }

      expect(
        loginSchema.safeParse({ username: "", password: "" }).success
      ).toBe(false);
      expect(
        loginSchema.safeParse({ username: 123, password: null }).success
      ).toBe(false);
      expect(loginSchema.safeParse(undefined).success).toBe(false);
    });

    it("integra zodResolver con useForm de React Hook Form", async () => {
      const { result } = renderHook(() =>
        useForm({
          resolver: zodResolver(loginSchema),
          defaultValues: { username: "ab", password: "123" },
        })
      );

      // Suscribir al Proxy de formState.errors antes de enviar
      void result.current.formState.errors;

      let validCalled = false;
      await act(async () => {
        await result.current.handleSubmit(() => {
          validCalled = true;
        })();
      });

      expect(validCalled).toBe(false);
      await waitFor(() => {
        expect(result.current.formState.errors.username?.message).toBe(
          "El nombre de usuario debe tener al menos 3 caracteres"
        );
      });
      expect(result.current.formState.errors.password).toBeDefined();
    });
  });
});

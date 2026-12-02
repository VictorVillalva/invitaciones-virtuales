// @vitest-environment node
import http from "node:http";
import type { AddressInfo } from "node:net";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/rsvp/[code]/route";
import { getServerRsvpEnv, ServerConfigError } from "@/lib/server/env";
import { resetRsvpRateLimiterForTests } from "@/lib/server/security/rate-limit";

describe("BFF RSVP — Configuración privada, Servicio y Route Handlers", () => {
  let upstreamServer: http.Server;
  let upstreamUrl: string;
  let lastAuthHeader: string | undefined;
  let upstreamPostCount = 0;

  const syntheticDb: Record<
    string,
    {
      hasKids: boolean;
      invitationQty: number;
      name: string;
      invitationId: string;
      uuid: string;
      hasConfirmed: boolean;
      adultsNo: number | null;
      kidsNo: number | null;
      internalSecretField?: string;
    }
  > = {
    "INV-EVENT-A-01": {
      hasKids: true,
      invitationQty: 4,
      name: "Familia Alfa Demo",
      invitationId: "INV-EVENT-A-01",
      uuid: "evt-a-001",
      hasConfirmed: false,
      adultsNo: null,
      kidsNo: null,
      internalSecretField: "internal-db-note-should-be-stripped",
    },
    "INV-EVENT-B-NO-KIDS": {
      hasKids: false,
      invitationQty: 2,
      name: "Invitado Beta Demo",
      invitationId: "INV-EVENT-B-NO-KIDS",
      uuid: "evt-b-002",
      hasConfirmed: false,
      adultsNo: null,
      kidsNo: null,
    },
  };

  beforeAll(async () => {
    upstreamServer = http.createServer((req, res) => {
      lastAuthHeader = req.headers.authorization;

      if (req.url === "/api/guests/INV-SLOW" && req.method === "GET") {
        // Simula respuesta lenta (mayor a timeout si se configura o abortable)
        setTimeout(() => {
          if (!res.writableEnded) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ data: syntheticDb["INV-EVENT-A-01"] }));
          }
        }, 50);
        return;
      }

      if (req.url === "/api/guests/INV-MALFORMED" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ unexpected: "shape" }));
        return;
      }

      const getMatch = req.url?.match(/^\/api\/guests\/([^/]+)$/);
      if (getMatch && req.method === "GET") {
        const code = decodeURIComponent(getMatch[1]);
        const guest = syntheticDb[code];
        if (!guest) {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Not found" }));
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ data: guest }));
        return;
      }

      const postMatch = req.url?.match(
        /^\/api\/guests\/confirm-assistance\/([^/]+)$/
      );
      if (postMatch && req.method === "POST") {
        upstreamPostCount += 1;
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
        return;
      }

      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => {
      upstreamServer.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = upstreamServer.address() as AddressInfo;
    upstreamUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      upstreamServer.close((err) => (err ? reject(err) : resolve()));
    });
  });

  beforeEach(() => {
    process.env.BACKEND_URL = upstreamUrl;
    process.env.TOKEN_ACCESS_API = "SYNTH_PRIVATE_SERVER_TOKEN_XYZ";
    process.env.ALLOW_LOCAL_HTTP_UPSTREAM = "true";
    lastAuthHeader = undefined;
    upstreamPostCount = 0;
    resetRsvpRateLimiterForTests();
  });

  describe("Configuración privada (env.ts)", () => {
    it("falla de forma segura si falta BACKEND_URL o TOKEN_ACCESS_API y nunca hace fallback a NEXT_PUBLIC", () => {
      const origUrl = process.env.BACKEND_URL;
      const origTok = process.env.TOKEN_ACCESS_API;
      process.env.NEXT_PUBLIC_TOKEN_ACCESS_API = "should-never-be-used";

      delete process.env.TOKEN_ACCESS_API;
      expect(() => getServerRsvpEnv()).toThrow(ServerConfigError);

      process.env.TOKEN_ACCESS_API = origTok;
      delete process.env.BACKEND_URL;
      expect(() => getServerRsvpEnv()).toThrow(ServerConfigError);

      process.env.BACKEND_URL = "not-a-valid-url";
      expect(() => getServerRsvpEnv()).toThrow(ServerConfigError);

      process.env.BACKEND_URL = origUrl;
      delete process.env.NEXT_PUBLIC_TOKEN_ACCESS_API;
    });

    it("rechaza HTTP no-local y acepta HTTPS", () => {
      process.env.BACKEND_URL = "http://remote-insecure.example.com";
      expect(() => getServerRsvpEnv()).toThrow(ServerConfigError);

      process.env.BACKEND_URL = "https://api.segura.example.com/";
      const env = getServerRsvpEnv();
      expect(env.backendUrl).toBe("https://api.segura.example.com");
    });
  });

  describe("GET /api/rsvp/[code]", () => {
    it("devuelve DTO sanitizado con Cache-Control no-store y envía token privado al upstream", async () => {
      const req = new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01", {
        headers: { Authorization: "client-spoofed-token" },
      });
      const res = await GET(req, {
        params: Promise.resolve({ code: "INV-EVENT-A-01" }),
      });

      expect(res.status).toBe(200);
      expect(res.headers.get("cache-control")).toContain("no-store");
      expect(lastAuthHeader).toBe("SYNTH_PRIVATE_SERVER_TOKEN_XYZ");

      const body = await res.json();
      expect(body.data.name).toBe("Familia Alfa Demo");
      expect(body.data.internalSecretField).toBeUndefined();
    });

    it("rechaza códigos inválidos con 400 sin contactar al upstream", async () => {
      const req = new NextRequest("http://127.0.0.1:3000/api/rsvp/bad..code!");
      const res = await GET(req, {
        params: Promise.resolve({ code: "bad..code!" }),
      });

      expect(res.status).toBe(400);
      expect(lastAuthHeader).toBeUndefined();
    });

    it("devuelve 404 para código inexistente y 502 para respuesta upstream malformada", async () => {
      const res404 = await GET(
        new NextRequest("http://127.0.0.1:3000/api/rsvp/NO-EXISTE"),
        { params: Promise.resolve({ code: "NO-EXISTE" }) }
      );
      expect(res404.status).toBe(404);

      const res502 = await GET(
        new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-MALFORMED"),
        { params: Promise.resolve({ code: "INV-MALFORMED" }) }
      );
      expect(res502.status).toBe(502);
    });

    it("devuelve 503 si el upstream no es alcanzable sin filtrar configuración privada", async () => {
      process.env.BACKEND_URL = "http://127.0.0.1:1";
      const res = await GET(
        new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01"),
        { params: Promise.resolve({ code: "INV-EVENT-A-01" }) }
      );
      expect(res.status).toBe(503);
      const text = await res.text();
      expect(text).not.toContain("SYNTH_PRIVATE_SERVER_TOKEN_XYZ");
      expect(text).not.toContain("127.0.0.1:1");
    });
  });

  describe("POST /api/rsvp/[code]", () => {
    it("confirma asistencia válida y deriva hasConfirmed en servidor", async () => {
      const req = new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adultsNo: 2, kidsNo: 2, message: "Listos" }),
      });
      const res = await POST(req, {
        params: Promise.resolve({ code: "INV-EVENT-A-01" }),
      });

      expect(res.status).toBe(200);
      expect(upstreamPostCount).toBe(1);
      expect(lastAuthHeader).toBe("SYNTH_PRIVATE_SERVER_TOKEN_XYZ");
      const json = await res.json();
      expect(json.data).toEqual({
        adultsNo: 2,
        kidsNo: 2,
        message: "Listos",
        hasConfirmed: true,
      });
    });

    it.each([
      ["negativos", { adultsNo: -1, kidsNo: 0, message: "" }],
      ["decimales", { adultsNo: 1.5, kidsNo: 0, message: "" }],
      ["campos extra no autorizados", { adultsNo: 1, kidsNo: 0, message: "", invitationQty: 99 }],
      ["exceso sobre invitationQty del backend", { adultsNo: 4, kidsNo: 1, message: "" }],
    ])("rechaza payload (%s) con 400 y NO ejecuta POST upstream", async (_label, payload) => {
      const req = new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const res = await POST(req, {
        params: Promise.resolve({ code: "INV-EVENT-A-01" }),
      });

      expect(res.status).toBe(400);
      expect(upstreamPostCount).toBe(0);
    });

    it("rechaza kidsNo > 0 cuando la invitación tiene hasKids: false", async () => {
      const req = new NextRequest(
        "http://127.0.0.1:3000/api/rsvp/INV-EVENT-B-NO-KIDS",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ adultsNo: 1, kidsNo: 1, message: "" }),
        }
      );
      const res = await POST(req, {
        params: Promise.resolve({ code: "INV-EVENT-B-NO-KIDS" }),
      });

      expect(res.status).toBe(400);
      expect(upstreamPostCount).toBe(0);
    });

    it("rechaza Content-Type inválido (415), JSON malformado (400) y cuerpo > 16KB (413)", async () => {
      const res415 = await POST(
        new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01", {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: "{}",
        }),
        { params: Promise.resolve({ code: "INV-EVENT-A-01" }) }
      );
      expect(res415.status).toBe(415);

      const res400 = await POST(
        new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{bad-json",
        }),
        { params: Promise.resolve({ code: "INV-EVENT-A-01" }) }
      );
      expect(res400.status).toBe(400);

      const res413 = await POST(
        new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adultsNo: 1,
            kidsNo: 0,
            message: "x".repeat(17_000),
          }),
        }),
        { params: Promise.resolve({ code: "INV-EVENT-A-01" }) }
      );
      expect(res413.status).toBe(413);
    });

    it("aplica rate limiting (429) tras superar el límite por código", async () => {
      for (let i = 0; i < 30; i += 1) {
        const okRes = await GET(
          new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01"),
          { params: Promise.resolve({ code: "INV-EVENT-A-01" }) }
        );
        expect(okRes.status).toBe(200);
      }

      const blockedRes = await GET(
        new NextRequest("http://127.0.0.1:3000/api/rsvp/INV-EVENT-A-01"),
        { params: Promise.resolve({ code: "INV-EVENT-A-01" }) }
      );
      expect(blockedRes.status).toBe(429);
      expect(blockedRes.headers.get("retry-after")).toBe("60");
    });
  });
});

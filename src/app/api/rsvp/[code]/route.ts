import { NextRequest, NextResponse } from "next/server";
import { checkRsvpRateLimit } from "@/lib/server/security/rate-limit";
import {
  fetchGuestByCode,
  RsvpServiceError,
  submitGuestConfirmation,
} from "@/lib/server/services/rsvp.service";
import {
  rsvpCodeSchema,
  rsvpConfirmBodySchema,
} from "@/lib/validation/rsvp.schema";

const MAX_BODY_BYTES = 16_384;

const PRIVATE_NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

function getClientKey(req: NextRequest): string {
  // Solo confiar en cabeceras de proxy cuando el despliegue confirma un proxy inverso confiable
  if (process.env.TRUST_PROXY_HEADERS === "true") {
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp && realIp.length <= 64) {
      return `ip:${realIp}`;
    }
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
      const first = forwarded.split(",")[0]?.trim();
      if (first && first.length <= 64) {
        return `ip:${first}`;
      }
    }
  }
  return "client:direct";
}

function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(body, {
    status,
    headers: {
      ...PRIVATE_NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const parsedCode = rsvpCodeSchema.safeParse(rawCode);
  if (!parsedCode.success) {
    return jsonResponse({ error: "Código de invitación inválido." }, 400);
  }

  const rate = checkRsvpRateLimit({
    code: parsedCode.data,
    clientKey: getClientKey(req),
  });
  if (!rate.allowed) {
    return jsonResponse(
      { error: "Demasiadas solicitudes. Intenta nuevamente más tarde." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds ?? 60) }
    );
  }

  try {
    const guest = await fetchGuestByCode(parsedCode.data);
    return jsonResponse({ data: guest }, 200);
  } catch (err) {
    if (err instanceof RsvpServiceError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    return jsonResponse({ error: "Error interno del servidor." }, 502);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const parsedCode = rsvpCodeSchema.safeParse(rawCode);
  if (!parsedCode.success) {
    return jsonResponse({ error: "Código de invitación inválido." }, 400);
  }

  const rate = checkRsvpRateLimit({
    code: parsedCode.data,
    clientKey: getClientKey(req),
  });
  if (!rate.allowed) {
    return jsonResponse(
      { error: "Demasiadas solicitudes. Intenta nuevamente más tarde." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds ?? 60) }
    );
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Tipo de contenido no soportado." }, 415);
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return jsonResponse({ error: "No se pudo leer el cuerpo de la solicitud." }, 400);
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return jsonResponse({ error: "El cuerpo excede el tamaño máximo permitido." }, 413);
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(rawText);
  } catch {
    return jsonResponse({ error: "Cuerpo JSON inválido." }, 400);
  }

  const parsedBody = rsvpConfirmBodySchema.safeParse(jsonBody);
  if (!parsedBody.success) {
    return jsonResponse(
      { error: parsedBody.error.issues[0]?.message ?? "Datos de confirmación inválidos." },
      400
    );
  }

  try {
    const result = await submitGuestConfirmation(parsedCode.data, parsedBody.data);
    return jsonResponse({ data: result }, 200);
  } catch (err) {
    if (err instanceof RsvpServiceError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    return jsonResponse({ error: "Error interno del servidor." }, 502);
  }
}

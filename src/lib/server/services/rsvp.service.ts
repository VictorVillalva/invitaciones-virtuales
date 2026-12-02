import "server-only";
import axios from "axios";
import { getServerRsvpEnv, ServerConfigError } from "@/lib/server/env";
import {
  type RsvpConfirmBody,
  type SanitizedGuestDto,
  sanitizeGuestDto,
  upstreamGuestSchema,
} from "@/lib/validation/rsvp.schema";

const UPSTREAM_TIMEOUT_MS = 8_000;
const MAX_RESPONSE_BYTES = 65_536;
const MAX_REQUEST_BYTES = 16_384;

export class RsvpServiceError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "RsvpServiceError";
  }
}

function mapAxiosError(err: unknown): RsvpServiceError {
  if (err instanceof RsvpServiceError) return err;
  if (err instanceof ServerConfigError) {
    return new RsvpServiceError(503, "Servicio temporalmente no disponible.");
  }
  if (axios.isAxiosError(err)) {
    if (err.code === "ECONNABORTED") {
      return new RsvpServiceError(504, "Tiempo de espera agotado.");
    }
    const status = err.response?.status;
    if (status === 404) {
      return new RsvpServiceError(404, "Invitación no disponible.");
    }
    if (status === 400 || status === 422) {
      return new RsvpServiceError(400, "Solicitud de confirmación inválida.");
    }
    if (status === 409) {
      return new RsvpServiceError(409, "Conflicto al procesar la confirmación.");
    }
    if (status !== undefined) {
      return new RsvpServiceError(502, "No se pudo validar la invitación.");
    }
    return new RsvpServiceError(503, "Servicio temporalmente no disponible.");
  }
  return new RsvpServiceError(502, "Error al procesar la solicitud.");
}

export async function fetchGuestByCode(
  code: string
): Promise<SanitizedGuestDto> {
  const { backendUrl, tokenAccessApi } = getServerRsvpEnv();
  const targetUrl = `${backendUrl}/api/guests/${encodeURIComponent(code)}`;

  try {
    const response = await axios.get(targetUrl, {
      timeout: UPSTREAM_TIMEOUT_MS,
      maxRedirects: 0,
      maxContentLength: MAX_RESPONSE_BYTES,
      headers: {
        Authorization: tokenAccessApi,
      },
    });

    const parsed = upstreamGuestSchema.safeParse(response.data);
    if (!parsed.success) {
      throw new RsvpServiceError(502, "Respuesta upstream inválida.");
    }
    return sanitizeGuestDto(parsed.data);
  } catch (err) {
    throw mapAxiosError(err);
  }
}

export async function submitGuestConfirmation(
  code: string,
  body: RsvpConfirmBody
): Promise<{
  adultsNo: number;
  kidsNo: number;
  message: string;
  hasConfirmed: boolean;
}> {
  const guest = await fetchGuestByCode(code);
  const total = body.adultsNo + body.kidsNo;

  if (total > guest.invitationQty) {
    throw new RsvpServiceError(
      400,
      `No puedes confirmar más de ${guest.invitationQty} personas.`
    );
  }

  if (!guest.hasKids && body.kidsNo > 0) {
    throw new RsvpServiceError(
      400,
      "Esta invitación no contempla pases para menores."
    );
  }

  const { backendUrl, tokenAccessApi } = getServerRsvpEnv();
  const targetUrl = `${backendUrl}/api/guests/confirm-assistance/${encodeURIComponent(code)}`;
  const upstreamPayload = {
    adultsNo: body.adultsNo,
    kidsNo: body.kidsNo,
    message: body.message,
    hasConfirmed: total > 0,
  };

  try {
    await axios.post(targetUrl, upstreamPayload, {
      timeout: UPSTREAM_TIMEOUT_MS,
      maxRedirects: 0,
      maxBodyLength: MAX_REQUEST_BYTES,
      maxContentLength: MAX_RESPONSE_BYTES,
      headers: {
        Authorization: tokenAccessApi,
        "Content-Type": "application/json",
      },
    });

    return upstreamPayload;
  } catch (err) {
    throw mapAxiosError(err);
  }
}

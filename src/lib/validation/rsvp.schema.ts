import { z } from "@/lib/validation/zod-config";

export const rsvpCodeSchema = z
  .string()
  .trim()
  .min(1, "Código de invitación requerido")
  .max(128, "Código de invitación inválido")
  .regex(/^[A-Za-z0-9_-]+$/, "Formato de código de invitación inválido");

export const rsvpConfirmBodySchema = z
  .object({
    adultsNo: z
      .number({ error: "La cantidad de adultos debe ser numérica" })
      .int("La cantidad de adultos debe ser un número entero")
      .min(0, "La cantidad de adultos no puede ser negativa")
      .max(100, "Cantidad de adultos fuera de rango"),
    kidsNo: z
      .number({ error: "La cantidad de menores debe ser numérica" })
      .int("La cantidad de menores debe ser un número entero")
      .min(0, "La cantidad de menores no puede ser negativa")
      .max(100, "Cantidad de menores fuera de rango"),
    message: z
      .string()
      .max(1000, "El mensaje excede la longitud máxima permitida")
      .optional()
      .default(""),
  })
  .strict();

export type RsvpConfirmBody = z.infer<typeof rsvpConfirmBodySchema>;

export const upstreamGuestSchema = z.object({
  data: z.object({
    hasKids: z.boolean().optional().default(false),
    invitationQty: z.number().int().min(0),
    name: z.string(),
    invitationId: z.string().optional().default(""),
    uuid: z.string().optional().default(""),
    hasConfirmed: z.boolean().optional().default(false),
    adultsNo: z.number().int().min(0).nullable().optional().default(null),
    kidsNo: z.number().int().min(0).nullable().optional().default(null),
    contactPhoneNumber: z.string().optional(),
  }),
});

export type SanitizedGuestDto = {
  hasKids: boolean;
  invitationQty: number;
  name: string;
  invitationId: string;
  uuid: string;
  hasConfirmed: boolean;
  adultsNo: number | null;
  kidsNo: number | null;
  contactPhoneNumber?: string;
};

export function sanitizeGuestDto(
  parsed: z.infer<typeof upstreamGuestSchema>
): SanitizedGuestDto {
  const d = parsed.data;
  const dto: SanitizedGuestDto = {
    hasKids: d.hasKids,
    invitationQty: d.invitationQty,
    name: d.name,
    invitationId: d.invitationId,
    uuid: d.uuid,
    hasConfirmed: d.hasConfirmed,
    adultsNo: d.adultsNo,
    kidsNo: d.kidsNo,
  };
  if (typeof d.contactPhoneNumber === "string") {
    dto.contactPhoneNumber = d.contactPhoneNumber;
  }
  return dto;
}

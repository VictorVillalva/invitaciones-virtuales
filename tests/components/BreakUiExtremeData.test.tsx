import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/components-admin/datatable/datatable";
import ConfirmacionWhatsapp from "@/components/components-invitations/Confirmacion/Confirmacion-Whatsapp";
import { rsvpConfirmBodySchema, rsvpCodeSchema } from "@/lib/validation/rsvp.schema";

interface ExtremeGuestRow {
  name: string;
  contact: string;
  pases: number;
}

const extremeColumns: ColumnDef<ExtremeGuestRow>[] = [
  { accessorKey: "name", header: "Nombre" },
  { accessorKey: "contact", header: "Contacto" },
  { accessorKey: "pases", header: "Pases" },
];

const extremeRows: ExtremeGuestRow[] = [
  {
    name: "Aleksandra Wiśniewska-Kowalczyk de los Ángeles del Sagrado Corazón",
    contact: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
    pases: 12,
  },
  {
    name: "J",
    contact: "5550001122",
    pases: 1,
  },
  {
    name: "<b>Sofía 🌸✨</b> & Familia",
    contact: "sin_espacios_ni_cortes_larguisimo_1234567890_abcdefghij",
    pases: 0,
  },
];

describe("Bloque G — Pruebas break-ui con datos sintéticos extremos", () => {
  it("DataTable renderiza nombres largos, de 1 letra, Unicode/emoji y escapa HTML sin fallos", () => {
    render(
      <DataTable
        columns={extremeColumns}
        data={extremeRows}
        filter="name"
        placeholderFilter="Buscar..."
      />
    );

    expect(
      screen.getByText("Aleksandra Wiśniewska-Kowalczyk de los Ángeles del Sagrado Corazón")
    ).toBeInTheDocument();
    expect(screen.getByText("J")).toBeInTheDocument();
    // Verifica que etiquetas HTML en datos se renderizan como texto literal y no como DOM
    expect(screen.getByText("<b>Sofía 🌸✨</b> & Familia")).toBeInTheDocument();
  });

  it("DataTable maneja lista vacía sin errores", () => {
    render(
      <DataTable
        columns={extremeColumns}
        data={[]}
        filter="name"
        placeholderFilter="Buscar..."
      />
    );
    expect(screen.getByText("No hay resultados.")).toBeInTheDocument();
  });

  it("ConfirmacionWhatsapp maneja nombre largo con Unicode y teléfono con símbolos", () => {
    render(
      <ConfirmacionWhatsapp
        phone="+52 (555) 123-4567 ext. 99"
        messageText="Confirmo asistencia para Aleksandra Wiśniewska-Kowalczyk 🎉"
      />
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link.getAttribute("href")).toContain("https://wa.me/52555123456799");
  });

  it("rsvp.schema rechaza cantidades negativas, decimales y códigos inválidos", () => {
    expect(rsvpCodeSchema.safeParse("").success).toBe(false);
    expect(rsvpCodeSchema.safeParse("../etc/passwd").success).toBe(false);
    expect(
      rsvpConfirmBodySchema.safeParse({ adultsNo: -1, kidsNo: 0 }).success
    ).toBe(false);
    expect(
      rsvpConfirmBodySchema.safeParse({ adultsNo: 1.5, kidsNo: 0 }).success
    ).toBe(false);
    expect(
      rsvpConfirmBodySchema.safeParse({ adultsNo: 1, kidsNo: 0, extra: true }).success
    ).toBe(false);
  });
});

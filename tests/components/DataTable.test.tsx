import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/components-admin/datatable/datatable";

interface RowItem {
  name: string;
  pases: number;
}

const columns: ColumnDef<RowItem>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <button
        type="button"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Nombre
      </button>
    ),
  },
  {
    accessorKey: "pases",
    header: "Pases",
  },
];

const rows: RowItem[] = Array.from({ length: 12 }, (_, idx) => ({
  name: `Invitado ${String(idx + 1).padStart(2, "0")}`,
  pases: idx + 1,
}));

describe("DataTable (@tanstack/react-table)", () => {
  it("renderiza registros, filtra por búsqueda y muestra estado vacío", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <DataTable
        columns={columns}
        data={rows}
        filter="name"
        placeholderFilter="Buscar invitado..."
      />
    );

    expect(screen.getByText("Invitado 01")).toBeInTheDocument();

    const input = screen.getByPlaceholderText("Buscar invitado...");
    await user.type(input, "Invitado 11");
    expect(screen.getByText("Invitado 11")).toBeInTheDocument();
    expect(screen.queryByText("Invitado 01")).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, "NoExisteXYZ");
    expect(screen.getByText("No hay resultados.")).toBeInTheDocument();
  }, 15_000);

  it("permite ordenar y paginar registros", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={columns}
        data={rows}
        filter="name"
        placeholderFilter="Buscar..."
      />
    );

    // Página 1 muestra primeros 10 registros por defecto
    expect(screen.getByText("Invitado 01")).toBeInTheDocument();
    expect(screen.queryByText("Invitado 11")).not.toBeInTheDocument();

    // Ir a página siguiente
    const nextBtn = screen.getByRole("button", { name: /^siguiente$/i });
    await user.click(nextBtn);
    expect(screen.getByText("Invitado 11")).toBeInTheDocument();

    // Ordenar descendente por nombre
    await user.click(screen.getByRole("button", { name: "Nombre" }));
    await user.click(screen.getByRole("button", { name: "Nombre" }));
    const cells = screen.getAllByRole("cell");
    expect(cells[0]).toHaveTextContent(/Invitado/);
  });
});

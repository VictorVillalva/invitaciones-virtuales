"use client";
/** Components */
import AppSidebarHeader from "@/components/components-admin/app-sidebar-header";
import { columnasInvitados } from "@/components/components-admin/datatable/columns";
import { DataTable } from "@/components/components-admin/datatable/datatable";
import { useAdminGuests, type Invitado } from "@/hooks/useAdminGuests";
/** Interfaces or Types */
import { BreadcrumbItem } from "@/types";
import React from "react";

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: "Lista Invitados",
    href: "/administrador/lista-invitados",
  },
];

export type { Invitado };

export default function ListaInvitados() {
  const { data, loading, accessDenied, errorMessage } = useAdminGuests();

  if (loading)
    return (
      <div className="h-screen flex flex-1 flex-col items-center justify-center text-center text-neutral-400 text-2xl font-medium">
        Cargando...
      </div>
    );
  return (
    <>
      <AppSidebarHeader breadcrumbs={breadcrumbs} />
      <main className="flex flex-col px-8 py-6 gap-8">
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold text-3xl text-rabe-primary-600">Lista de Invitados</h1>
          <small className="text-muted-foreground">Revisa el estado de confirmacion y otros datos mas de todos tus invitados.</small>
        </div>
        {(accessDenied || errorMessage) && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}
        <DataTable
          columns={columnasInvitados}
          data={data}
          placeholderFilter="Nombre..."
          filter="name"
        />
      </main>
    </>
  );
}

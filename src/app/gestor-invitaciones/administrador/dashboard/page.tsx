"use client";
import AppSidebarHeader from "@/components/components-admin/app-sidebar-header";
import CardData from "@/components/components-admin/card-data";
import { columnasInvitados } from "@/components/components-admin/datatable/columns";
import { DataTable } from "@/components/components-admin/datatable/datatable";
import { useAdminGuests, type Invitado } from "@/hooks/useAdminGuests";
import { useUserData } from "@/hooks/useProvider";
import { BreadcrumbItem } from "@/types";
import { User, Users } from "lucide-react";
import React from "react";

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: "Dashboard",
    href: "gestor-invitaciones/administrador/dashboard",
  },
];

export type { Invitado };

export default function Dashboard() {
  const { data, loading, accessDenied, errorMessage } = useAdminGuests();
  const user = useUserData();

  if (loading)
    return (
      <div className="h-screen flex flex-1 flex-col items-center justify-center text-center text-neutral-400 text-2xl font-medium">
        Cargando...
      </div>
    );

  const resumen = data.reduce(
    (acc, invitado) => {
      if (invitado.hasConfirmed) {
        acc.adultos += invitado.adultsNo ?? 0;
        acc.ninos += invitado.kidsNo ?? 0;
        acc.total += (invitado.adultsNo ?? 0) + (invitado.kidsNo ?? 0);
      }
      return acc;
    },
    { adultos: 0, ninos: 0, total: 0 }
  );

  const formatDate = (dateString?: string): string => {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";

    return date.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <>
      <AppSidebarHeader breadcrumbs={breadcrumbs} />
      <main className="px-8 py-6 flex flex-col gap-8">
        <div className="flex lg:flex-row flex-col gap-4">
          <div className="w-full flex flex-col gap-1">
            <h1 className=" text-3xl tracking-tight text-neutral-700">
              Bienvenida <b className="text-rabe-primary-600">{user?.username || ""}</b>
            </h1>
            <small className="text-muted-foreground">
              Mira un resumen general de tus invitados a tu evento especial.
            </small>
          </div>
          <div className="lg:flex hidden w-full flex-col gap-4 lg:flex-row lg:justify-end lg:items-end">
            <div className="flex flex-col">
              <small className="text-muted-foreground">Fecha del Evento</small>
              <p className="text-rabe-primary-600 tracking-[-0.08em] font-bold">
                {formatDate(user?.eventDate) || "Fecha no disponible"}
              </p>
            </div>
            <div className="flex flex-col">
              <small className="text-muted-foreground">Fecha Limite de Confirmacion</small>
              <p className="text-rabe-primary-600 tracking-[-0.08em] font-bold">
                {formatDate(user?.eventDeadLine) || "Fecha no disponible"}
              </p>
            </div>
          </div>
        </div>
        {(accessDenied || errorMessage) && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}
        <div className="flex flex-col lg:flex-row gap-4">
          <CardData icon={<User size={16} />} title="Adultos Confirmados" data={resumen.adultos} />
          <CardData icon={<User size={16} />} title="Menores Confirmados" data={resumen.ninos} />
          <CardData icon={<Users size={16} />} title="Total de Personas Confirmadas" data={resumen.total} />
        </div>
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

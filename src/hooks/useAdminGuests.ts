"use client";
import {
  clearAdminSession,
  getAdminTokenCookie,
  getSessionEpoch,
  onSessionCleared,
  readAuthenticatedUserData,
} from "@/lib/auth/session";
import api from "@/lib/api";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export type Invitado = {
  id: string;
  name: string;
  hasConfirmed: boolean;
  invitationQty: number;
  kidsNo: number;
  adultsNo: number;
  phoneNumber: string;
  message: string;
};

export function useAdminGuests() {
  const [data, setData] = useState<Invitado[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const unsubscribe = onSessionCleared(() => {
      if (!active) return;
      setData([]);
      setAccessDenied(false);
      setErrorMessage(null);
    });

    async function fetchData() {
      const token = getAdminTokenCookie();
      const storedUser = readAuthenticatedUserData();

      if (!token || !storedUser?.uuid) {
        clearAdminSession({ redirect: true, navigate: router.replace });
        if (active) {
          setData([]);
          setLoading(false);
        }
        return;
      }

      const requestEpoch = getSessionEpoch();

      try {
        const res = await api.get(
          `/api/guests/invitation/${encodeURIComponent(storedUser.uuid)}`
        );
        if (!active || getSessionEpoch() !== requestEpoch) return;
        const guestList = Array.isArray(res.data?.data?.guestList)
          ? res.data.data.guestList
          : [];
        setData(guestList);
        setAccessDenied(false);
        setErrorMessage(null);
      } catch (err) {
        if (!active || getSessionEpoch() !== requestEpoch) return;
        setData([]);
        if (axios.isAxiosError(err) && err.response?.status === 403) {
          setAccessDenied(true);
          setErrorMessage(
            "Acceso denegado. No tienes permisos para consultar este evento."
          );
        } else if (axios.isAxiosError(err) && err.response?.status === 401) {
          // El interceptor de api.ts ya invalida la sesión y redirige al login
          setErrorMessage("Tu sesión ha expirado. Redirigiendo al login...");
        } else {
          setErrorMessage(
            "No fue posible cargar la lista de invitados. Intenta nuevamente."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  return {
    data,
    loading,
    accessDenied,
    errorMessage,
  };
}

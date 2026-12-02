import {
  clearAdminSession,
  getAdminTokenCookie,
  getSessionEpoch,
} from "@/lib/auth/session";
import axios, { type InternalAxiosRequestConfig } from "axios";

interface EpochRequestConfig extends InternalAxiosRequestConfig {
  __sessionEpoch?: number;
}

const urlBase = process.env.NEXT_PUBLIC_BACKEND_URL;

const api = axios.create({
  baseURL: urlBase,
  timeout: 10_000,
});

api.interceptors.request.use((config) => {
  const epochConfig = config as EpochRequestConfig;
  epochConfig.__sessionEpoch = getSessionEpoch();

  const token = getAdminTokenCookie();
  if (token) {
    config.headers.Authorization = `${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const reqEpoch = (response.config as EpochRequestConfig | undefined)
      ?.__sessionEpoch;
    if (reqEpoch !== undefined && reqEpoch !== getSessionEpoch()) {
      return Promise.reject(new Error("Sesión invalidada durante la solicitud."));
    }
    return response;
  },
  (error) => {
    const reqEpoch = (error?.config as EpochRequestConfig | undefined)
      ?.__sessionEpoch;
    if (reqEpoch !== undefined && reqEpoch !== getSessionEpoch()) {
      return Promise.reject(new Error("Sesión invalidada durante la solicitud."));
    }

    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearAdminSession({ redirect: true });
    }

    return Promise.reject(error);
  }
);

export default api;

import axios from "axios";
import { leerToken } from "../lib/almacenamiento";

// URL del backend configurable por entorno (.env -> EXPO_PUBLIC_API_URL)
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Antes de CADA petición: si tenemos pulsera, la añadimos a la cabecera.
// En /auth/ (registro y login) no hace falta, así que no se manda.
api.interceptors.request.use(async (config) => {
  const token = await leerToken();
  if (token && !config.url.startsWith("/auth/")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Saca un mensaje entendible de cualquier error de la API
export function leerError(error) {
  // El backend respondió con nuestro ErrorResponse { status, mensaje, errores }
  if (error.response?.data?.mensaje) {
    return {
      mensaje: error.response.data.mensaje,
      errores: error.response.data.errores ?? {},
    };
  }
  // El backend respondió, pero sin mensaje (por ejemplo, un 401 del portero)
  if (error.response) {
    return { mensaje: "Ha ocurrido un error. Inténtalo de nuevo", errores: {} };
  }
  // No hubo respuesta: el backend está apagado o la URL está mal
  return { mensaje: "No se puede conectar con el servidor", errores: {} };
}
import axios from "axios";

// URL del backend configurable por entorno (.env -> EXPO_PUBLIC_API_URL)
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

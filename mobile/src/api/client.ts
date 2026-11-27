import axios from "axios";
import * as SecureStore from "expo-secure-store";

export const TOKEN_KEY = "token";

// Satu instance axios untuk semua request ke backend.
// Timeout 60 detik supaya aman kalau server baru bangun dari tidur.
const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
});

// Sebelum setiap request, tempelkan token login (kalau ada)
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

/**
 * Klien axios tunggal untuk HADIRIN API (Laravel Sanctum).
 *
 * baseUrl diambil dari NEXT_PUBLIC_API_URL (di-inline saat build; selalu tulis
 * literal `process.env.NEXT_PUBLIC_API_URL` seperti ini). Token Sanctum dibaca
 * dari cookie pada setiap request, tidak di-cache di memori, supaya selalu
 * sinkron dengan cookie yang dilihat middleware.
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { clearSession, getToken } from './auth';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { Accept: 'application/json' },
  withCredentials: false,
});

/** Lampirkan Bearer token pada setiap request keluar. */
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Tangani 401 (token hilang/kadaluarsa/ditolak role). Hanya untuk request yang
 * MEMBAWA token — kegagalan POST /login (tanpa token) ditangani oleh form
 * login itu sendiri agar pesan error tetap tampil.
 */
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const carriedToken = error.config?.headers?.Authorization;
    if (error.response?.status === 401 && carriedToken) {
      clearSession();
      if (typeof window !== 'undefined' && window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  },
);

export default api;

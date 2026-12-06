/**
 * Ekstraksi pesan error dari respons Laravel via Axios.
 *
 * - 422 (validasi): ambil pesan field pertama dari `errors`.
 * - 403 (forbidden): pesan RoleMiddleware — penolakan role.
 * - 401/500/lainnya: pesan envelope bila ada.
 * - Network error (tidak ada respons): pesan cadangan.
 */

import { AxiosError } from 'axios';

interface LaravelErrorData {
  message?: string;
  errors?: Record<string, string[]>;
  success?: boolean;
}

export function extractApiError(error: unknown, fallback: string): string {
  if (!(error instanceof AxiosError) || !error.response) {
    return fallback;
  }

  const { status, data } = error.response;
  const body = (data ?? {}) as LaravelErrorData;

  if (status === 422 && body.errors) {
    const firstMessage = Object.values(body.errors)[0]?.[0];
    return firstMessage ?? body.message ?? fallback;
  }

  return body.message ?? fallback;
}

/** Ambil daftar pesan validasi per field (untuk error inline di form). */
export function extractFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof AxiosError) || error.response?.status !== 422) {
    return {};
  }

  const body = (error.response.data ?? {}) as LaravelErrorData;
  const fieldErrors: Record<string, string> = {};

  Object.entries(body.errors ?? {}).forEach(([field, messages]) => {
    if (messages.length > 0) {
      fieldErrors[field] = messages[0];
    }
  });

  return fieldErrors;
}

/** True bila error adalah penolakan hak akses (403) dari backend. */
export function isForbidden(error: unknown): boolean {
  return error instanceof AxiosError && error.response?.status === 403;
}

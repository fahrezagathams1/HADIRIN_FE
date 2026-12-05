/**
 * Helper otentikasi sisi klien (browser).
 *
 * Token Sanctum disimpan di cookie (bukan localStorage) agar bisa dibaca oleh
 * Next middleware untuk proteksi rute sebelum render. Cookie TIDAK httpOnly
 * karena axios di sisi klien harus membacanya untuk header Authorization.
 *
 * Peran (role) disimpan terpisah HANYA untuk keperluan redirect rute di sisi
 * frontend. Otorisasi sebenarnya tetap ditegakkan oleh backend (Sanctum + role
 * middleware); cookie role mudah dipalsukan dan tidak boleh dipercaya sebagai
 * keamanan.
 */

export type Role = 'admin' | 'siswa' | 'supervisor';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

/** Role backend `supervisor` ditampilkan sebagai area `mentor` di frontend. */
export const ROUTE_BY_ROLE: Record<Role, string> = {
  admin: '/admin',
  siswa: '/dashboard',
  supervisor: '/mentor',
};

const TOKEN_KEY = 'hadirin_token';
const ROLE_KEY = 'hadirin_role';

/** Ambil nilai cookie mentah berdasarkan nama (cekssum sederhana). */
function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match?.split('=').slice(1).join('=');
}

function setCookie(name: string, value: string, maxAgeDays = 7): void {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? ';secure' : '';
  document.cookie = `${name}=${value};path=/;max-age=${maxAgeDays * 86400};samesite=lax${secure}`;
}

function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=;path=/;max-age=0`;
}

export function saveSession(token: string, role: Role): void {
  setCookie(TOKEN_KEY, token);
  setCookie(ROLE_KEY, role);
}

export function clearSession(): void {
  deleteCookie(TOKEN_KEY);
  deleteCookie(ROLE_KEY);
}

export function getToken(): string | undefined {
  const token = getCookie(TOKEN_KEY);
  return token ? token.trim() : undefined;
}

export function getRole(): Role | undefined {
  return getCookie(ROLE_KEY) as Role | undefined;
}

/**
 * Redirect ke area sesuai role. Dipakai setelah login maupun saat user
 * mencoba mengakses area role lain. Mengganti halaman penuh (bukan navigasi
 * klien) supaya middleware ikut berjalan bersih.
 */
export function redirectToRoleHome(role: Role): void {
  if (typeof window === 'undefined') return;
  window.location.href = ROUTE_BY_ROLE[role];
}

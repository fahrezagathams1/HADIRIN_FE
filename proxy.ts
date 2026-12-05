/**
 * Proxy generasi Next.js 16 (sebelumnya `middleware.ts`).
 *
 * Menjalankan gate rute SEBELUM render:
 *   - Halaman login `/`          → bila sudah punya token, lempar ke area role.
 *   - Area role `/admin` dll.    → butuh token + cookie role yang cocok.
 *
 * Runtime: Node.js (default Next 16, tidak bisa diubah). Jangan tambahkan
 * `export const config = { runtime: ... }` di file ini — akan melempar error.
 *
 * CATATAN KEAMANAN: pengecekan di sini hanya mencegah halaman role salah
 * tampil (UX). Cookie `hadirin_role` bisa dipalsukan klien. Otorisasi yang
 * sebenarnya tetap ditegakkan oleh backend melalui token Sanctum + role
 * middleware pada setiap request API.
 */

import { NextResponse } from 'next/server';
import type { NextProxy } from 'next/server';

type RouteRole = 'admin' | 'siswa' | 'supervisor';

/** Area frontend ↔ role yang boleh mengaksesnya. */
const PROTECTED_AREAS: { prefix: string; role: RouteRole }[] = [
  { prefix: '/admin', role: 'admin' },
  { prefix: '/dashboard', role: 'siswa' },
  { prefix: '/mentor', role: 'supervisor' },
];

const LOGIN_PATH = '/';
const ROLE_HOME: Record<RouteRole, string> = {
  admin: '/admin',
  siswa: '/dashboard',
  supervisor: '/mentor',
};

export const proxy: NextProxy = (request) => {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('hadirin_token')?.value;
  const role = request.cookies.get('hadirin_role')?.value as RouteRole | undefined;
  // Bila role cookie tidak dikenali, anggap belum login (tidak ada tujuan).
  const home = role && ROLE_HOME[role] ? ROLE_HOME[role] : null;

  // Sudah login? Jangan tampilkan halaman login lagi.
  if (pathname === LOGIN_PATH && token && home) {
    return NextResponse.redirect(new URL(home, request.url));
  }

  // Area yang dilindungi: cek token lalu cocokkan role.
  const area = PROTECTED_AREAS.find(({ prefix }) => pathname.startsWith(prefix));
  if (!area) {
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  if (role !== area.role) {
    // User keliru masuk area role lain — kembalikan ke area miliknya bila
    // role-nya valid; bila role tidak dikenal, anggap belum login.
    return NextResponse.redirect(new URL(home ?? LOGIN_PATH, request.url));
  }

  return NextResponse.next();
};

export const config = {
  /**
   * Hanya rute aplikasi yang masuk gate. Mengabaikan aset statis, favicon,
   * dan internal Next agar redirect otentikasi tidak memblokir CSS/JS.
   */
  matcher: ['/', '/admin/:path*', '/dashboard/:path*', '/mentor/:path*'],
};

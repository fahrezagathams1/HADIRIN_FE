'use client';

/**
 * Penjaga (guard) area Admin — lapis pertahanan tambahan di sisi klien.
 *
 * `proxy.ts` sudah memblokir rute `/admin/*` berdasarkan cookie, tetapi
 * cookie `hadirin_role` bisa dipalsukan. Guard ini memvalidasi data user
 * yang dihidrasi dari server (`GET /api/me`) lewat `AuthProvider`: bila
 * peran pengguna yang terverifikasi bukan `admin`, halaman ditolak secara
 * aman dan pengguna diarahkan kembali ke area miliknya.
 *
 * Otorisasi sebenarnya tetap ditegakkan backend (Sanctum + `role:admin`)
 * pada setiap request API.
 */

import React from 'react';
import { useAuth } from '@/contexts/auth-context';
import { ROUTE_BY_ROLE } from '@/lib/auth';

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-sm text-zinc-500 dark:text-zinc-400 animate-pulse">
          Memverifikasi sesi admin…
        </div>
      </div>
    );
  }

  // `user` dihidrasi dari server; null berarti token tidak valid (proxy
  // seharusnya sudah mengalihkan, tetapi jaga tetap aman).
  if (!user || user.role !== 'admin') {
    const home = user && ROUTE_BY_ROLE[user.role] ? ROUTE_BY_ROLE[user.role] : '/';

    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="max-w-sm w-full bg-white dark:bg-zinc-900 border border-rose-200 dark:border-rose-900 rounded-xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-full bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-rose-600 dark:text-rose-400"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </div>

          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Akses Ditolak
          </h2>

          <p className="text-[13px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Halaman manajemen ini hanya dapat diakses oleh administrator.
            Akun Anda tidak memiliki hak akses untuk area ini.
          </p>

          <button
            type="button"
            onClick={() => {
              window.location.href = home;
            }}
            className="px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 border border-blue-800 text-white text-[13px] font-semibold transition-colors"
          >
            Kembali ke area saya
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

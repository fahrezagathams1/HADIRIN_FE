// app/admin/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

import { AdminDashboardData, getAdminDashboard } from '@/lib/admin';
import { extractApiError } from '@/lib/api-error';

function StatCard({
  label,
  value,
  sublabel,
  loading,
}: {
  label: string;
  value: string;
  sublabel: string;
  loading: boolean;
}) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-5">
      <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 block">
        {label}
      </span>
      <span className="text-3xl font-black text-blue-950 dark:text-blue-100 block mt-2">
        {loading ? '…' : value}
      </span>
      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mt-1 block">
        {sublabel}
      </span>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminDashboardData | null>(null);
  // Loading diinisialisasi true: fetch berjalan saat komponen pertama kali dimuat.
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  /** Muat statistik dashboard dari GET /api/dashboard/admin. */
  useEffect(() => {
    let active = true;

    getAdminDashboard()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            extractApiError(
              error,
              'Gagal memuat data dashboard. Periksa koneksi ke server.'
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const statusRows: { label: string; key: keyof AdminDashboardData; tone: string }[] = [
    { label: 'Menunggu Verifikasi', key: 'pending_attendances', tone: 'text-amber-600 dark:text-amber-400' },
    { label: 'Disetujui', key: 'approved_attendances', tone: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Ditolak', key: 'rejected_attendances', tone: 'text-rose-600 dark:text-rose-400' },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER PAGE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-blue-950 dark:text-blue-100 tracking-tight">
            Pusat Kendali Sistem PKL
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
            Ringkasan sistem, pemantauan aktivitas siswa, dan rekapitulasi kehadiran.
          </p>
        </div>

        {/* AKSI CEPAT */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin/data-siswa/create-siswa"
            className="px-4 py-2 bg-blue-900 text-white rounded-md text-xs font-bold hover:bg-blue-800 border border-blue-800 transition-all"
          >
            + Tambah Siswa
          </Link>
          <Link
            href="/admin/industri/create"
            className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-md text-xs font-bold hover:border-zinc-400 transition-all"
          >
            + Tambah Mitra
          </Link>
        </div>
      </div>

      {/* PESAN ERROR */}
      {loadError && (
        <div className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 rounded-lg px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
          {loadError}
        </div>
      )}

      {/* STAT CARDS (4 COLUMNS) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Siswa PKL"
          value={stats ? String(stats.total_students) : '…'}
          sublabel="Siswa Terdaftar"
          loading={loading}
        />
        <StatCard
          label="Total Supervisor"
          value={stats ? String(stats.total_supervisors) : '…'}
          sublabel="Pembimbing Terdaftar"
          loading={loading}
        />
        <StatCard
          label="Total Presensi"
          value={stats ? String(stats.total_attendances) : '…'}
          sublabel="Keseluruhan Periode"
          loading={loading}
        />
        <StatCard
          label="Status Server"
          value="Beroperasi"
          loading={loading}
          sublabel={
            loading
              ? 'Memeriksa…'
              : loadError
                ? 'Terjadi kendala'
                : 'Tersambung ke API'
          }
        />
      </div>

      {/* LOWER SECTION (REKAP VERIFIKASI) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* RINGKASAN VERIFIKASI PRESENSI (2 COLS) */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Ringkasan Verifikasi Presensi
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                Rekap status seluruh data kehadiran siswa.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statusRows.map((row) => (
              <div
                key={row.key}
                className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4"
              >
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-bold block">
                  {row.label}
                </span>
                <span className={`text-2xl font-black mt-1 block ${row.tone}`}>
                  {loading ? '…' : stats ? stats[row.key] : '-'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* AKSI MANAJEMEN (1 COL) */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-6">
          <h2 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Manajemen Data
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 mb-5">
            Akses cepat pengelolaan data utama.
          </p>

          <div className="space-y-2.5">
            <Link
              href="/admin/data-siswa"
              className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md hover:border-blue-400 transition-colors"
            >
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Data Siswa
              </span>
              <span className="text-xs font-bold text-blue-900 dark:text-blue-300">
                Kelola →
              </span>
            </Link>
            <Link
              href="/admin/industri"
              className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md hover:border-blue-400 transition-colors"
            >
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Mitra Industri
              </span>
              <span className="text-xs font-bold text-blue-900 dark:text-blue-300">
                Kelola →
              </span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

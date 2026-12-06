'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

import { AdminStudent, deriveStudentStatus, formatDate, getStudent } from '@/lib/admin';
import { extractApiError } from '@/lib/api-error';

// --- INLINE SVG ICONS ---
const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export default function AdminDetailSiswaSlidePage() {
  const params = useParams();
  const studentId = params?.id as string | undefined;

  const [student, setStudent] = useState<AdminStudent | null>(null);
  // Loading diinisialisasi true bila ada ID: fetch berjalan saat komponen dimuat.
  const [loading, setLoading] = useState(!!studentId);
  const [loadError, setLoadError] = useState<string | null>(
    studentId ? null : 'ID siswa tidak ditemukan pada URL.'
  );

  /** Muat detail siswa dari GET /api/students/{id}. */
  useEffect(() => {
    if (!studentId) return;

    let active = true;

    getStudent(studentId)
      .then((data) => {
        if (active) setStudent(data);
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            extractApiError(error, 'Gagal memuat detail siswa. Mungkin data tidak ditemukan.')
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [studentId]);

  return (
    <div className="relative min-h-screen bg-[#F4F4F5] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-6 lg:p-10">

      {/* Konten Latar Belakang (Dashboard Admin di belakang slide) */}
      <div className="max-w-6xl mx-auto space-y-6 opacity-30 pointer-events-none">
        <div className="h-8 w-64 bg-zinc-200 dark:bg-zinc-700 rounded-lg" />
        <div className="h-96 w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl" />
      </div>

      {/* OVERLAY GELAP DI LUAR PANEL */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity" />

      {/* PANEL SLIDE-OVER DARI KANAN */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out translate-x-0">

        {/* HEADER PANEL */}
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-900 border border-blue-800 flex items-center justify-center font-bold text-white">
              {(student?.user?.name ?? '?').charAt(0)}
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-zinc-900 dark:text-zinc-100">
                {student?.user?.name ?? 'Memuat…'}
              </h2>
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400 font-mono">
                NIS: {student?.nis ?? '-'}
              </p>
            </div>
          </div>

          {/* Tombol Tutup / Kembali */}
          <Link
            href="/admin/data-siswa"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-400 transition-colors"
          >
            <XIcon />
          </Link>
        </div>

        {/* BODY KONTEN PANEL (Bisa Di-scroll) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading && (
            <div className="py-16 text-center text-sm text-zinc-500 dark:text-zinc-400 animate-pulse">
              Memuat detail siswa…
            </div>
          )}

          {loadError && (
            <div className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 rounded-xl px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
              {loadError}
            </div>
          )}

          {!loading && !loadError && student && (
            <>
              {/* Status & Periode */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">Status PKL</span>
                  <div className="text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {deriveStudentStatus(student)}
                  </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">Tanggal Mulai</span>
                  <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 font-mono">
                    {formatDate(student.start_date)}
                  </div>
                </div>
              </div>

              {/* Penempatan & Akademik */}
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h3 className="text-[13px] font-bold text-zinc-900 dark:text-zinc-100 border-b border-zinc-200 dark:border-zinc-800 pb-2">Penempatan & Akademik</h3>
                <div className="space-y-3 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Jurusan:</span>
                    <span className="text-zinc-900 dark:text-zinc-100 font-medium">{student.major}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Perusahaan Mitra:</span>
                    <span className="text-zinc-900 dark:text-zinc-100 font-semibold text-blue-700 dark:text-blue-400">
                      {student.company?.name ?? 'Belum ditempatkan'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Pembimbing Lapangan:</span>
                    <span className="text-zinc-900 dark:text-zinc-100">
                      {student.company?.supervisor_name ?? '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Tanggal Selesai:</span>
                    <span className="text-zinc-900 dark:text-zinc-100 font-mono">
                      {formatDate(student.end_date)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Informasi Kontak */}
              <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h3 className="text-[13px] font-bold text-zinc-900 dark:text-zinc-100 border-b border-zinc-200 dark:border-zinc-800 pb-2">Informasi Kontak</h3>
                <div className="space-y-2 text-[13px]">
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Email:</span>
                    <span className="text-zinc-900 dark:text-zinc-100 font-mono">{student.user?.email ?? '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">No. Telepon:</span>
                    <span className="text-zinc-900 dark:text-zinc-100 font-mono">{student.phone ?? '-'}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* FOOTER PANEL (AKSI) */}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 flex items-center justify-between gap-3">
          <Link
            href="/admin/data-siswa"
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-center text-[13px] font-medium transition-all"
          >
            Tutup
          </Link>
          <Link
            href={`/admin/data-siswa/${studentId}/edit`}
            className="w-full px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 border border-blue-800 text-white text-center text-[13px] font-medium transition-all shadow-sm"
          >
            Edit Data Siswa
          </Link>
        </div>

      </div>

    </div>
  );
}

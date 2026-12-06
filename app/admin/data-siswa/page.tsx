'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

import ConfirmDialog from '../components/ConfirmDialog';
import {
  AdminStudent,
  deleteStudent,
  deriveStudentStatus,
  formatDate,
  getStudents,
} from '@/lib/admin';
import { extractApiError, isForbidden } from '@/lib/api-error';

// ==========================================
// INLINE SVG ICONS
// ==========================================
const PlusIcon = () => (
    <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 4v16m8-8H4"
        />
    </svg>
);

const SearchIcon = () => (
    <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="m21 21-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
        />
    </svg>
);

const UsersIcon = () => (
    <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
        />
    </svg>
);

const CheckCircleIcon = () => (
    <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="m9 12 2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
    </svg>
);

const GraduationIcon = () => (
    <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="m22 10-10-5L2 10l10 5 10-5ZM6 12.5v4.5c3 2 9 2 12 0v-4.5"
        />
    </svg>
);

/** Badge status sesuai turunan periode PKL. */
function StatusBadge({ status }: { status: string }) {
    if (status === 'Aktif') {
        return (
            <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded">
                Aktif
            </span>
        );
    }
    if (status === 'Selesai') {
        return (
            <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded">
                Selesai
            </span>
        );
    }
    return (
        <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded">
            Menunggu
        </span>
    );
}

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function DataSiswaPage() {
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('Semua');

    const [students, setStudents] = useState<AdminStudent[]>([]);
    // Loading diinisialisasi true: fetch berjalan saat komponen pertama kali dimuat.
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    // State dialog konfirmasi hapus
    const [deleteTarget, setDeleteTarget] = useState<AdminStudent | null>(null);
    const [deleting, setDeleting] = useState(false);

    /** Muat daftar siswa dari GET /api/students (sekali saat mount). */
    useEffect(() => {
        let active = true;

        getStudents()
            .then((data) => {
                if (active) setStudents(data);
            })
            .catch((error) => {
                if (active) {
                    setLoadError(
                        extractApiError(
                            error,
                            'Gagal memuat data siswa. Periksa koneksi ke server.'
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

    /** FILTER DATA */
    const filteredStudents = students.filter((student) => {
        const searchMatch =
            (student.user?.name ?? '').toLowerCase().includes(search.toLowerCase()) ||
            student.nis.toLowerCase().includes(search.toLowerCase());

        const statusMatch =
            filterStatus === 'Semua' ||
            deriveStudentStatus(student) === filterStatus;

        return searchMatch && statusMatch;
    });

    const counts = {
        total: students.length,
        aktif: students.filter((s) => deriveStudentStatus(s) === 'Aktif').length,
        selesai: students.filter((s) => deriveStudentStatus(s) === 'Selesai').length,
    };

    /** Konfirmasi → DELETE /api/students/{id}. */
    const handleConfirmDelete = async () => {        if (!deleteTarget) return;

        setDeleting(true);
        try {
            await deleteStudent(deleteTarget.id);
            setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id));
            setNotice(`Data siswa "${deleteTarget.user?.name ?? deleteTarget.nis}" berhasil dihapus.`);
            setDeleteTarget(null);
        } catch (error) {
            if (isForbidden(error)) {
                setNotice('Akses ditolak: hanya admin yang dapat menghapus data siswa.');
            } else {
                setNotice(
                    extractApiError(error, 'Gagal menghapus data siswa. Coba lagi.')
                );
            }
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">

            {/* NOTISI SUKSES/ERROR */}
            {notice && (
                <div className="flex items-start justify-between gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 text-xs text-zinc-700 dark:text-zinc-300 shadow-sm">
                    <span>{notice}</span>
                    <button
                        type="button"
                        onClick={() => setNotice(null)}
                        className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 shrink-0"
                        aria-label="Tutup pesan"
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* HEADER PAGE & ACTION BUTTON */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-blue-950 dark:text-blue-100 tracking-tight">
                        Data Siswa PKL
                    </h1>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                        Kelola daftar seluruh siswa peserta Praktek Kerja Lapangan.
                    </p>
                </div>

                {/* TAMBAH SISWA */}
                <Link
                    href="/admin/data-siswa/create-siswa"
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-md text-xs font-bold hover:bg-blue-800 border border-blue-800 transition-all self-start sm:self-auto"
                >
                    <PlusIcon />
                    <span>Tambah Siswa</span>
                </Link>
            </div>

            {/* SUMMARY DATA */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-4 flex items-center justify-between">
                    <div>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium block">Total Siswa Terdaftar</span>
                        <span className="text-2xl font-black text-blue-950 dark:text-blue-100 mt-1 block">
                            {loading ? '…' : counts.total}
                        </span>
                    </div>
                    <div className="w-10 h-10 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md flex items-center justify-center text-zinc-500 dark:text-zinc-400">
                        <UsersIcon />
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-4 flex items-center justify-between">
                    <div>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium block">Aktif Melaksanakan</span>
                        <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 block">
                            {loading ? '…' : counts.aktif}
                        </span>
                    </div>
                    <div className="w-10 h-10 bg-emerald-50 border border-emerald-200 rounded-md flex items-center justify-center text-emerald-600">
                        <CheckCircleIcon />
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-4 flex items-center justify-between">
                    <div>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium block">Selesai / Alumni</span>
                        <span className="text-2xl font-black text-blue-700 dark:text-blue-400 mt-1 block">
                            {loading ? '…' : counts.selesai}
                        </span>
                    </div>
                    <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-md flex items-center justify-center text-blue-600">
                        <GraduationIcon />
                    </div>
                </div>
            </div>

            {/* TABLE CONTAINER */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-6 space-y-4">

                {/* FILTER & SEARCH */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <input
                            type="text"
                            placeholder="Cari berdasarkan nama atau NIS..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 font-medium"
                        />
                        <div className="absolute left-3 top-2.5 text-zinc-400 dark:text-zinc-500">
                            <SearchIcon />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">Status:</label>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs rounded-md px-3 py-2 focus:outline-none focus:border-blue-500 font-medium"
                        >
                            <option value="Semua">Semua Status</option>
                            <option value="Aktif">Aktif</option>
                            <option value="Selesai">Selesai</option>
                            <option value="Menunggu">Menunggu</option>
                        </select>
                    </div>
                </div>

                {/* STATE ERROR */}
                {loadError && (
                    <div className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 rounded-md px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
                        {loadError}
                    </div>
                )}

                {/* STATE LOADING */}
                {loading && (
                    <div className="py-12 text-center text-xs text-zinc-500 dark:text-zinc-400 animate-pulse">
                        Memuat data siswa…
                    </div>
                )}

                {/* TABLE */}
                {!loading && !loadError && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                                    <th className="py-3 px-3">Siswa & NIS</th>
                                    <th className="py-3 px-3">Jurusan</th>
                                    <th className="py-3 px-3">Perusahaan Mitra</th>
                                    <th className="py-3 px-3">Periode PKL</th>
                                    <th className="py-3 px-3">Status</th>
                                    <th className="py-3 px-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                                {filteredStudents.length > 0 ? (
                                    filteredStudents.map((item) => {
                                        const status = deriveStudentStatus(item);
                                        return (
                                            <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">

                                                {/* NAMA & NIS */}
                                                <td className="py-3.5 px-3">
                                                    <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                                                        {item.user?.name ?? 'Tanpa Nama'}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono block">
                                                        NIS: {item.nis}
                                                    </span>
                                                </td>

                                                {/* JURUSAN */}
                                                <td className="py-3.5 px-3">
                                                    <span className="text-zinc-700 dark:text-zinc-300 font-medium block">
                                                        {item.major}
                                                    </span>
                                                    {item.phone && (
                                                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono block">
                                                            {item.phone}
                                                        </span>
                                                    )}
                                                </td>

                                                {/* PERUSAHAAN */}
                                                <td className="py-3.5 px-3 text-zinc-700 dark:text-zinc-300 font-medium">
                                                    {item.company?.name ?? (
                                                        <span className="text-zinc-400 dark:text-zinc-600">Belum ditempatkan</span>
                                                    )}
                                                </td>

                                                {/* PERIODE PKL (MULAI - BERES) */}
                                                <td className="py-3.5 px-3 text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">
                                                    <div>{formatDate(item.start_date)}</div>
                                                    <div className="text-[10px] text-zinc-400 dark:text-zinc-500">
                                                        s/d {formatDate(item.end_date)}
                                                    </div>
                                                </td>

                                                {/* STATUS */}
                                                <td className="py-3.5 px-3">
                                                    <StatusBadge status={status} />
                                                </td>

                                                {/* AKSI */}
                                                <td className="py-3.5 px-3 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <Link
                                                            href={`/admin/data-siswa/${item.id}`}
                                                            className="px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded hover:border-blue-400 hover:text-blue-900 dark:hover:text-blue-200 transition-all inline-block"
                                                        >
                                                            Detail
                                                        </Link>
                                                        <Link
                                                            href={`/admin/data-siswa/${item.id}/edit`}
                                                            className="px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded hover:border-blue-400 hover:text-blue-900 dark:hover:text-blue-200 transition-all inline-block"
                                                        >
                                                            Edit
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(item)}
                                                            className="px-2.5 py-1 text-[11px] font-medium bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded hover:bg-rose-100 transition-all"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center">
                                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                                {students.length === 0
                                                    ? 'Belum ada data siswa. Tambahkan siswa baru untuk memulai.'
                                                    : 'Tidak ada data siswa yang ditemukan.'}
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* RINGKASAN JUMLAH */}
                {!loading && !loadError && (
                    <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                        <span>
                            Menampilkan <span className="text-zinc-900 dark:text-zinc-100 font-medium">{filteredStudents.length}</span> dari {students.length} siswa
                        </span>
                    </div>
                )}
            </div>

            {/* DIALOG KONFIRMASI HAPUS */}
            <ConfirmDialog
                open={deleteTarget !== null}
                title="Apakah Anda yakin?"
                tone="danger"
                confirmLabel="Ya, Hapus"
                loading={deleting}
                onCancel={() => (deleting ? undefined : setDeleteTarget(null))}
                onConfirm={handleConfirmDelete}
                message={
                    deleteTarget ? (
                        <>
                            Data siswa <strong>{deleteTarget.user?.name ?? deleteTarget.nis}</strong> akan dihapus
                            secara permanen bersama akun login-nya. Tindakan ini tidak dapat dibatalkan.
                        </>
                    ) : null
                }
            />
        </div>
    );
}

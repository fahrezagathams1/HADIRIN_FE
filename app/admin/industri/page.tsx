'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

import ConfirmDialog from '../components/ConfirmDialog';
import {
  AdminCompany,
  AdminStudent,
  deleteCompany,
  getCompanies,
  getStudents,
} from '@/lib/admin';
import { extractApiError, isForbidden } from '@/lib/api-error';

// Types
interface PartnerRow extends AdminCompany {
  /** Jumlah siswa yang ditempatkan di perusahaan ini. */
  studentCount: number;
}

export default function MitraIndustriPage() {
  const [search, setSearch] = useState('');

  // State untuk Slide-Over Detail
  const [selectedPartner, setSelectedPartner] = useState<PartnerRow | null>(null);

  const [partners, setPartners] = useState<PartnerRow[]>([]);
  // Loading diinisialisasi true: fetch berjalan saat komponen pertama kali dimuat.
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // State dialog konfirmasi hapus
  const [deleteTarget, setDeleteTarget] = useState<PartnerRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  /** Muat daftar perusahaan + jumlah siswa per perusahaan (sekali saat mount). */
  useEffect(() => {
    let active = true;

    Promise.all([getCompanies(), getStudents()])
      .then(([companies, students]) => {
        if (!active) return;

        const countByCompany = new Map<number, number>();
        students.forEach((student: AdminStudent) => {
          countByCompany.set(
            student.company_id,
            (countByCompany.get(student.company_id) ?? 0) + 1
          );
        });

        setPartners(
          companies.map((company) => ({
            ...company,
            studentCount: countByCompany.get(company.id) ?? 0,
          }))
        );
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            extractApiError(
              error,
              'Gagal memuat data mitra industri. Periksa koneksi ke server.'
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

  // Filter Data
  const filteredPartners = partners.filter((partner) => {
    const matchesSearch =
      partner.name.toLowerCase().includes(search.toLowerCase()) ||
      (partner.address ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (partner.supervisor_name ?? '').toLowerCase().includes(search.toLowerCase());

    return matchesSearch;
  });

  /** Konfirmasi → DELETE /api/companies/{id}. */
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await deleteCompany(deleteTarget.id);
      setPartners((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setNotice(`Mitra industri "${deleteTarget.name}" berhasil dihapus.`);
      setDeleteTarget(null);
      setSelectedPartner(null);
    } catch (error) {
      if (isForbidden(error)) {
        setNotice('Akses ditolak: hanya admin yang dapat menghapus mitra industri.');
      } else {
        setNotice(
          extractApiError(error, 'Gagal menghapus mitra industri. Coba lagi.')
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-900 dark:text-zinc-100 relative">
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

      {/* HEADER PAGE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950 dark:text-blue-100">
            Data Mitra Industri
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
            Kelola daftar perusahaan dan instansi penyedia kuota Praktek Kerja Lapangan (PKL).
          </p>
        </div>

        <Link
          href="/admin/industri/create"
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-900 text-white rounded-md text-xs font-bold hover:bg-blue-800 border border-blue-800 transition-all self-start sm:self-auto"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-7-7h14" />
          </svg>
          <span>Tambah Mitra</span>
        </Link>
      </div>

      {/* STATS / METRIK */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium block">Total Perusahaan</span>
            <span className="text-2xl font-black text-blue-950 dark:text-blue-100 mt-1 block">
              {loading ? '…' : partners.length}
            </span>
          </div>
          <div className="w-10 h-10 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md flex items-center justify-center text-zinc-500 dark:text-zinc-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium block">Total Siswa Ditempatkan</span>
            <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 block">
              {loading ? '…' : partners.reduce((acc, curr) => acc + curr.studentCount, 0)} Siswa
            </span>
          </div>
          <div className="w-10 h-10 bg-emerald-50 border border-emerald-200 rounded-md flex items-center justify-center text-emerald-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 4 4 0 016 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium block">Mitra tanpa Siswa</span>
            <span className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-1 block">
              {loading ? '…' : partners.filter((p) => p.studentCount === 0).length}
            </span>
          </div>
          <div className="w-10 h-10 bg-amber-50 border border-amber-200 rounded-md flex items-center justify-center text-amber-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* CONTAINER TABEL & FILTER */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-lg p-6 space-y-4">
        {/* FILTER BAR */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              placeholder="Cari perusahaan, alamat, atau pembimbing..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 font-medium"
            />
            <svg
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3 top-2.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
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
            Memuat data mitra industri…
          </div>
        )}

        {/* TABEL PERUSAHAAN MITRA */}
        {!loading && !loadError && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  <th className="py-3 px-3">Perusahaan</th>
                  <th className="py-3 px-3">Alamat</th>
                  <th className="py-3 px-3">Kontak</th>
                  <th className="py-3 px-3">Pembimbing Lapangan</th>
                  <th className="py-3 px-3">Siswa Ditempatkan</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                {filteredPartners.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-zinc-500 dark:text-zinc-400">
                      {partners.length === 0
                        ? 'Belum ada mitra industri. Tambahkan mitra baru untuk memulai.'
                        : 'Tidak ada mitra industri yang sesuai dengan kriteria pencarian.'}
                    </td>
                  </tr>
                ) : (
                  filteredPartners.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-none">
                      {/* PERUSAHAAN */}
                      <td className="py-3.5 px-3">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                          {item.name}
                        </span>
                        {item.email && (
                          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono block mt-0.5">
                            {item.email}
                          </span>
                        )}
                      </td>

                      {/* ALAMAT */}
                      <td className="py-3.5 px-3">
                        <span className="text-zinc-700 dark:text-zinc-300 font-medium block truncate max-w-[200px]">
                          {item.address ?? '-'}
                        </span>
                      </td>

                      {/* KONTAK */}
                      <td className="py-3.5 px-3">
                        <span className="text-zinc-700 dark:text-zinc-300 font-medium block font-mono">
                          {item.phone ?? '-'}
                        </span>
                      </td>

                      {/* PEMBIMBING LAPANGAN */}
                      <td className="py-3.5 px-3">
                        <span className="text-zinc-700 dark:text-zinc-300 font-medium block">
                          {item.supervisor_name ?? '-'}
                        </span>
                      </td>

                      {/* JUMLAH SISWA */}
                      <td className="py-3.5 px-3">
                        <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded ${
                          item.studentCount > 0
                            ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'
                        }`}>
                          {item.studentCount} Siswa
                        </span>
                      </td>

                      {/* AKSI */}
                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Tombol Detail -> Slide-over */}
                          <button
                            onClick={() => setSelectedPartner(item)}
                            title="Detail"
                            className="px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded hover:border-blue-400 hover:text-blue-900 dark:hover:text-blue-200"
                          >
                            Detail
                          </button>

                          {/* Tombol Edit -> Pindah Halaman ke /admin/industri/edit?id=... */}
                          <Link
                            href={`/admin/industri/edit?id=${item.id}`}
                            title="Edit"
                            className="px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded hover:border-blue-400 hover:text-blue-900 dark:hover:text-blue-200 inline-block"
                          >
                            Edit
                          </Link>

                          {/* Tombol Hapus */}
                          <button
                            title="Hapus"
                            onClick={() => setDeleteTarget(item)}
                            className="px-2.5 py-1 text-[11px] font-medium bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded hover:bg-rose-100"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* RINGKASAN JUMLAH */}
        {!loading && !loadError && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              Menampilkan {filteredPartners.length} dari {partners.length} Mitra Industri
            </span>
          </div>
        )}
      </div>

      {/* SLIDE-OVER / DRAWER DETAIL MITRA */}
      {selectedPartner && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedPartner(null)}
          ></div>

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
              <div className="space-y-6">
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
                  <div>
                    <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">
                      ID: {selectedPartner.id}
                    </span>
                    <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                      {selectedPartner.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedPartner(null)}
                    className="p-1.5 rounded-md text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Drawer Body */}
                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium block">Alamat Lengkap</span>
                    <span className="text-zinc-700 dark:text-zinc-300 mt-0.5 block">
                      {selectedPartner.address ?? '-'}
                    </span>
                  </div>

                  <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-3">
                    <h3 className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px]">Informasi Kontak</h3>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">Email Perusahaan</span>
                      <span className="text-zinc-900 dark:text-zinc-100 font-medium font-mono">
                        {selectedPartner.email ?? '-'}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">No. Telepon</span>
                      <span className="text-zinc-900 dark:text-zinc-100 font-medium font-mono">
                        {selectedPartner.phone ?? '-'}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-3">
                    <h3 className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px]">Informasi Pembimbing</h3>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 block">Nama Pembimbing</span>
                      <span className="text-zinc-900 dark:text-zinc-100 font-medium">
                        {selectedPartner.supervisor_name ?? '-'}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 space-y-3">
                    <h3 className="text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px]">Penempatan PKL</h3>
                    <div className="bg-zinc-50 dark:bg-zinc-800 p-3 rounded-md border border-zinc-200 dark:border-zinc-800">
                      <div className="flex justify-between">
                        <span className="text-zinc-600 dark:text-zinc-400">Siswa Ditempatkan:</span>
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          {selectedPartner.studentCount} Siswa
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 flex gap-3">
                <Link
                  href={`/admin/industri/edit?id=${selectedPartner.id}`}
                  className="flex-1 py-2 bg-blue-900 text-white rounded-md font-bold text-center hover:bg-blue-800 border border-blue-800 transition"
                >
                  Edit Mitra
                </Link>
                <button
                  onClick={() => setSelectedPartner(null)}
                  className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-md font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
              Mitra industri <strong>{deleteTarget.name}</strong> akan dihapus
              {deleteTarget.studentCount > 0 ? (
                <>
                  {' '}— perusahaan ini masih memiliki <strong>{deleteTarget.studentCount} siswa terdaftar</strong>.
                  Penghapusan dapat menyebabkan data penempatan siswa ikut terhapus.
                </>
              ) : null}
              . Tindakan ini tidak dapat dibatalkan.
            </>
          ) : null
        }
      />
    </div>
  );
}

'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

import ConfirmDialog from '../../../components/ConfirmDialog';
import {
  AdminCompany,
  StudentPayload,
  getCompanies,
  getStudent,
  updateStudent,
} from '@/lib/admin';
import { extractApiError, extractFieldErrors, isForbidden } from '@/lib/api-error';

// --- INLINE SVG ICONS ---
const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
);

function EditSiswaForm() {
  const params = useParams();
  const studentId = params?.id as string | undefined;

  const [companies, setCompanies] = useState<AdminCompany[]>([]);
  // Loading diinisialisasi true bila ada ID: fetch berjalan saat komponen dimuat.
  const [loading, setLoading] = useState(!!studentId);
  const [loadError, setLoadError] = useState<string | null>(
    studentId ? null : 'ID siswa tidak ditemukan pada URL.'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nis: '',
    phone: '',
    major: '',
    companyId: '',
    startDate: '',
    endDate: '',
  });

  // State dialog konfirmasi sebelum PUT dikirim
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /** Muat detail siswa (GET /api/students/{id}) + daftar perusahaan. */
  useEffect(() => {
    if (!studentId) return;

    let active = true;

    Promise.all([getStudent(studentId), getCompanies()])
      .then(([student, companyList]) => {
        if (!active) return;
        setFormData({
          name: student.user?.name ?? '',
          email: student.user?.email ?? '',
          nis: student.nis ?? '',
          phone: student.phone ?? '',
          major: student.major ?? '',
          companyId: student.company_id ? String(student.company_id) : '',
          startDate: student.start_date ?? '',
          endDate: student.end_date ?? '',
        });
        setCompanies(companyList);
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            extractApiError(error, 'Gagal memuat data siswa. Mungkin data tidak ditemukan.')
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // JANGAN kirim request di sini — tampilkan dialog konfirmasi dulu.
    setFormError(null);
    setFieldErrors({});
    setConfirmOpen(true);
  };

  /** Baru setelah admin menekan "Ya, Simpan" request PUT dikirim. */
  const handleConfirmSubmit = async () => {
    if (!studentId) return;

    setSubmitting(true);

    const payload: StudentPayload = {
      name: formData.name,
      email: formData.email,
      nis: formData.nis,
      phone: formData.phone || null,
      major: formData.major,
      company_id: formData.companyId,
      start_date: formData.startDate || null,
      end_date: formData.endDate || null,
    };

    try {
      await updateStudent(studentId, payload);
      routerBack();
    } catch (error) {
      setConfirmOpen(false);
      if (isForbidden(error)) {
        setFormError('Akses ditolak: hanya admin yang dapat mengubah data siswa.');
      } else {
        setFieldErrors(extractFieldErrors(error));
        setFormError(
          extractApiError(error, 'Gagal menyimpan perubahan. Periksa kembali isian form.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const routerBack = () => {
    window.location.href = '/admin/data-siswa';
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center text-sm text-zinc-500 dark:text-zinc-400 animate-pulse">
        Memuat data siswa…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/admin/data-siswa"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
        >
          <ArrowLeftIcon />
          <span>Kembali ke Data Siswa</span>
        </Link>
        <div className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 rounded-lg px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
          {loadError}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">

      {/* HEADER & NAVIGASI KEMBALI */}
      <div className="space-y-1.5 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <Link
          href="/admin/data-siswa"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1"
        >
          <ArrowLeftIcon />
          <span>Kembali ke Data Siswa</span>
        </Link>
        <h1 className="text-2xl font-bold text-blue-950 dark:text-blue-100 tracking-tight">
          Edit Data Siswa
        </h1>
        <p className="text-[13px] text-zinc-600 dark:text-zinc-400">
          Perbarui informasi peserta PKL (ID: {studentId}) di dalam sistem.
        </p>
      </div>

      {/* PESAN ERROR */}
      {formError && (
        <div className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 rounded-lg px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
          {formError}
        </div>
      )}

      {/* FORM CARD */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Nama Lengkap Siswa</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-500 ${
                fieldErrors.name ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
              }`}
              required
            />
            {fieldErrors.name && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.name}</span>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">NIS</label>
            <input
              type="text"
              name="nis"
              value={formData.nis}
              onChange={handleChange}
              className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus:border-blue-500 ${
                fieldErrors.nis ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
              }`}
              required
            />
            {fieldErrors.nis && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.nis}</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Email Akun</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-500 ${
                fieldErrors.email ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
              }`}
              required
            />
            {fieldErrors.email && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.email}</span>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">No. Telepon</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Jurusan</label>
            <input
              type="text"
              name="major"
              value={formData.major}
              onChange={handleChange}
              className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-500 ${
                fieldErrors.major ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
              }`}
              required
            />
            {fieldErrors.major && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.major}</span>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Perusahaan Mitra Penempatan</label>
            <select
              name="companyId"
              value={formData.companyId}
              onChange={handleChange}
              className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-500 cursor-pointer ${
                fieldErrors.company_id ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
              }`}
              required
            >
              <option value="">— Pilih perusahaan mitra —</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
            {fieldErrors.company_id && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.company_id}</span>
            )}
          </div>
        </div>

        {/* TANGGAL MULAI DAN TANGGAL SELESAI (PERIODE PKL) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Tanggal Mulai PKL</label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Tanggal Selesai PKL</label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 font-mono focus:outline-none focus:border-blue-500"
            />
            {fieldErrors.end_date && (
              <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.end_date}</span>
            )}
          </div>
        </div>

        {/* FOOTER AKSI */}
        <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-3">
          <Link
            href="/admin/data-siswa"
            className="px-5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-400 text-[13px] font-medium transition-all"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 border border-blue-800 text-white text-[13px] font-semibold transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Simpan Perubahan
          </button>
        </div>

      </form>

      {/* DIALOG KONFIRMASI SEBELUM PUT */}
      <ConfirmDialog
        open={confirmOpen}
        title="Apakah Anda yakin?"
        confirmLabel="Ya, Simpan Perubahan"
        loading={submitting}
        onCancel={() => (submitting ? undefined : setConfirmOpen(false))}
        onConfirm={handleConfirmSubmit}
        message={
          <>
            Perubahan pada data siswa <strong>{formData.name || '(nama belum diisi)'}</strong>
            (NIS: <strong>{formData.nis || '-'}</strong>) akan disimpan ke sistem.
            Pastikan data yang dimasukkan sudah benar.
          </>
        }
      />

    </div>
  );
}

export default function AdminEditSiswaPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-16 text-center text-sm text-zinc-500 dark:text-zinc-400 animate-pulse">
          Memuat halaman edit…
        </div>
      }
    >
      <EditSiswaForm />
    </Suspense>
  );
}

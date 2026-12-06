'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import ConfirmDialog from '../../components/ConfirmDialog';
import { AdminCompany, StudentPayload, createStudent, getCompanies } from '@/lib/admin';
import { extractApiError, extractFieldErrors, isForbidden } from '@/lib/api-error';

// --- INLINE SVG ICONS ---
const ArrowLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
);

export default function CreateSiswaPage() {
  const router = useRouter();

  const [companies, setCompanies] = useState<AdminCompany[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirmation: '',
    nis: '',
    phone: '',
    major: '',
    companyId: '',
    startDate: '',
    endDate: '',
  });

  // State dialog konfirmasi sebelum POST dikirim
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /** Muat daftar perusahaan untuk dropdown penempatan. */
  useEffect(() => {
    getCompanies()
      .then((data) => setCompanies(data))
      .catch(() => setFormError('Gagal memuat daftar mitra industri untuk pilihan penempatan.'));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Hapus error field saat user mengetik ulang field tersebut.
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

  /** Baru setelah admin menekan "Ya, Simpan" request POST dikirim. */
  const handleConfirmSubmit = async () => {
    setSubmitting(true);

    const payload: StudentPayload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      password_confirmation: formData.passwordConfirmation,
      nis: formData.nis,
      phone: formData.phone || null,
      major: formData.major,
      company_id: formData.companyId,
      start_date: formData.startDate || null,
      end_date: formData.endDate || null,
    };

    try {
      await createStudent(payload);
      router.push('/admin/data-siswa');
    } catch (error) {
      setConfirmOpen(false);
      if (isForbidden(error)) {
        setFormError('Akses ditolak: hanya admin yang dapat menambahkan data siswa.');
      } else {
        setFieldErrors(extractFieldErrors(error));
        setFormError(
          extractApiError(error, 'Gagal menambahkan siswa. Periksa kembali isian form.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">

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
          Tambah Siswa Baru
        </h1>
        <p className="text-[13px] text-zinc-600 dark:text-zinc-400">
          Tambahkan data siswa baru yang akan mengikuti program Praktek Kerja Lapangan.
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

        {/* DATA IDENTITAS */}
        <div className="space-y-4">
          <h3 className="text-[12px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Data Identitas</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Nama Lengkap *</label>
              <input
                type="text"
                name="name"
                placeholder="Contoh: Adriel Nararya"
                value={formData.name}
                onChange={handleChange}
                className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 ${
                  fieldErrors.name ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
                required
              />
              {fieldErrors.name && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.name}</span>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">NIS *</label>
              <input
                type="text"
                name="nis"
                placeholder="Contoh: 0051234567"
                value={formData.nis}
                onChange={handleChange}
                className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 font-mono placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 ${
                  fieldErrors.nis ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
                required
              />
              {fieldErrors.nis && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.nis}</span>
              )}
            </div>
          </div>
        </div>

        {/* DATA AKUN LOGIN */}
        <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="text-[12px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Akun Login Siswa</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Email *</label>
              <input
                type="email"
                name="email"
                placeholder="siswa@sekolah.sch.id"
                value={formData.email}
                onChange={handleChange}
                className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 ${
                  fieldErrors.email ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
                required
              />
              {fieldErrors.email && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.email}</span>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Kata Sandi *</label>
              <input
                type="password"
                name="password"
                placeholder="Minimal 8 karakter"
                value={formData.password}
                onChange={handleChange}
                className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 ${
                  fieldErrors.password ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
                minLength={8}
                required
              />
              {fieldErrors.password && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.password}</span>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Ulangi Kata Sandi *</label>
              <input
                type="password"
                name="passwordConfirmation"
                placeholder="Ulangi kata sandi"
                value={formData.passwordConfirmation}
                onChange={handleChange}
                className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 ${
                  fieldErrors.password ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
                minLength={8}
                required
              />
              {fieldErrors.password_confirmation && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.password_confirmation}</span>
              )}
            </div>
          </div>
        </div>

        {/* DATA SEKOLAH */}
        <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="text-[12px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Data Sekolah</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Jurusan *</label>
              <input
                type="text"
                name="major"
                placeholder="Contoh: Rekayasa Perangkat Lunak"
                value={formData.major}
                onChange={handleChange}
                className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 ${
                  fieldErrors.major ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
                required
              />
              {fieldErrors.major && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.major}</span>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">No. Telepon (opsional)</label>
              <input
                type="text"
                name="phone"
                placeholder="Contoh: 0812-3456-7890"
                value={formData.phone}
                onChange={handleChange}
                className={`w-full bg-white dark:bg-zinc-900 border rounded-xl px-4 py-2.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 ${
                  fieldErrors.phone ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
              />
              {fieldErrors.phone && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.phone}</span>
              )}
            </div>
          </div>
        </div>

        {/* DATA PKL & PERIODE */}
        <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <h3 className="text-[12px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Data Penempatan PKL</h3>
          <div className="space-y-2">
            <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">Perusahaan Mitra *</label>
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
            {companies.length === 0 && (
              <span className="text-[11px] text-amber-600 dark:text-amber-400 block">
                Belum ada mitra industri terdaftar — siswa wajib ditempatkan di perusahaan yang ada.
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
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
            Simpan Siswa Baru
          </button>
        </div>

      </form>

      {/* DIALOG KONFIRMASI SEBELUM POST */}
      <ConfirmDialog
        open={confirmOpen}
        title="Apakah Anda yakin?"
        confirmLabel="Ya, Simpan Siswa"
        loading={submitting}
        onCancel={() => (submitting ? undefined : setConfirmOpen(false))}
        onConfirm={handleConfirmSubmit}
        message={
          <>
            Data siswa <strong>{formData.name || '(nama belum diisi)'}</strong> (NIS: <strong>{formData.nis || '-'}</strong>)
            akan disimpan ke sistem. Pastikan data yang dimasukkan sudah benar.
          </>
        }
      />

    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import ConfirmDialog from '../../components/ConfirmDialog';
import { CompanyPayload, createCompany } from '@/lib/admin';
import { extractApiError, extractFieldErrors, isForbidden } from '@/lib/api-error';

// ==========================================
// TYPES
// ==========================================
interface PartnerFormData {
  name: string;
  address: string;
  phone: string;
  email: string;
  supervisorName: string;
}

// ==========================================
// INLINE SVG ICONS
// ==========================================
const BuildingIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2-2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4" />
    <path d="M10 10h4" />
    <path d="M10 14h4" />
    <path d="M10 18h4" />
  </svg>
);

const MapPinIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const UserCheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <polyline points="16 11 18 13 22 9" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </svg>
);

const PlusIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function CreateMitraPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<PartnerFormData>({
    name: '',
    address: '',
    phone: '',
    email: '',
    supervisorName: '',
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // State dialog konfirmasi sebelum POST dikirim
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // HANDLE CHANGE
  // ==========================================
  const handleChange = (field: keyof PartnerFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // ==========================================
  // HANDLE SUBMIT — buka dialog konfirmasi dulu
  // ==========================================
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setConfirmOpen(true);
  };

  /** Baru setelah admin menekan "Ya, Simpan" request POST dikirim. */
  const handleConfirmSubmit = async () => {
    setSubmitting(true);

    const payload: CompanyPayload = {
      name: formData.name,
      address: formData.address || null,
      phone: formData.phone || null,
      email: formData.email || null,
      supervisor_name: formData.supervisorName || null,
    };

    try {
      await createCompany(payload);
      router.push('/admin/industri');
    } catch (error) {
      setConfirmOpen(false);
      if (isForbidden(error)) {
        setFormError('Akses ditolak: hanya admin yang dapat menambahkan mitra industri.');
      } else {
        setFieldErrors(extractFieldErrors(error));
        setFormError(
          extractApiError(error, 'Gagal menambahkan mitra industri. Periksa kembali isian form.')
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-8 lg:px-10 pt-0 pb-16 space-y-8">
      {/* ==========================================
          HEADER
      ========================================== */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div className="text-[13px] text-zinc-500 dark:text-zinc-400">
          Admin
          <span className="mx-1.5 text-zinc-400 dark:text-zinc-500">/</span>
          Data Mitra Industri
          <span className="mx-1.5 text-zinc-400 dark:text-zinc-500">/</span>
          <span className="text-zinc-900 dark:text-zinc-100">Tambah Mitra</span>
        </div>

        <h1 className="text-2xl font-bold text-blue-950 dark:text-blue-100 tracking-tight mt-1.5">
          Tambah Mitra Industri
        </h1>

        <p className="text-[13px] text-zinc-600 dark:text-zinc-400 mt-1">
          Daftarkan perusahaan atau instansi baru sebagai penyedia kuota Praktek Kerja Lapangan (PKL).
        </p>
      </div>

      {/* PESAN ERROR */}
      {formError && (
        <div className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 rounded-lg px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
          {formError}
        </div>
      )}

      {/* ==========================================
          FORM
      ========================================== */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm rounded-xl overflow-hidden"
        noValidate
      >
        {/* ==========================================
            FORM HEADER
        ========================================== */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800">
          <h2 className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100">
            Informasi Mitra Industri
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            Lengkapi informasi perusahaan beserta kontak pembimbing lapangan dengan benar.
          </p>
        </div>

        {/* ==========================================
            FORM CONTENT
        ========================================== */}
        <div className="p-6 space-y-7">
          {/* ==========================================
              IDENTITAS PERUSAHAAN
          ========================================== */}
          <FormSection
            icon={<BuildingIcon />}
            title="Identitas Perusahaan"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                label="Nama Perusahaan / Instansi"
                required
                placeholder="Contoh: PT Technology Indonesia"
                value={formData.name}
                onChange={(value) => handleChange('name', value)}
                error={fieldErrors.name}
              />
            </div>
          </FormSection>

          {/* ==========================================
              LOKASI & KONTAK
          ========================================== */}
          <FormSection
            icon={<MapPinIcon />}
            title="Lokasi & Kontak"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                label="No. Telepon Perusahaan"
                placeholder="Contoh: 022-1234567"
                value={formData.phone}
                onChange={(value) => handleChange('phone', value)}
                error={fieldErrors.phone}
              />

              <FormInput
                label="Email Perusahaan"
                placeholder="Contoh: hr@perusahaan.co.id"
                value={formData.email}
                onChange={(value) => handleChange('email', value)}
                error={fieldErrors.email}
              />
            </div>

            <div className="space-y-2 pt-2">
              <label className="block text-[12px] text-zinc-700 dark:text-zinc-300 font-medium">
                Alamat Lengkap
              </label>
              <textarea
                rows={3}
                placeholder="Contoh: Jl. Raya Utama No. 88"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className={`w-full px-4 py-3 text-[13px] bg-white dark:bg-zinc-900 border rounded-xl focus:outline-none focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-colors resize-none ${
                  fieldErrors.address ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
                }`}
              />
              {fieldErrors.address && (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{fieldErrors.address}</span>
              )}
            </div>
          </FormSection>

          {/* ==========================================
              PEMBIMBING LAPANGAN
          ========================================== */}
          <FormSection
            icon={<UserCheckIcon />}
            title="Pembimbing Lapangan"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                label="Nama Pembimbing Lapangan"
                placeholder="Contoh: Budi Santoso"
                value={formData.supervisorName}
                onChange={(value) => handleChange('supervisorName', value)}
                error={fieldErrors.supervisor_name}
              />
            </div>
          </FormSection>
        </div>

        {/* ==========================================
            FOOTER ACTION
        ========================================== */}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 flex items-center justify-between gap-3">
          {/* KEMBALI */}
          <Link
            href="/admin/industri"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all text-[12px] font-medium"
          >
            <ArrowLeftIcon />
            <span>Kembali</span>
          </Link>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 text-white border border-blue-800 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-[12px] font-semibold"
          >
            <PlusIcon />
            <span>
              {submitting ? 'Menyimpan...' : 'Simpan Mitra'}
            </span>
          </button>
        </div>
      </form>

      {/* DIALOG KONFIRMASI SEBELUM POST */}
      <ConfirmDialog
        open={confirmOpen}
        title="Apakah Anda yakin?"
        confirmLabel="Ya, Simpan Mitra"
        loading={submitting}
        onCancel={() => (submitting ? undefined : setConfirmOpen(false))}
        onConfirm={handleConfirmSubmit}
        message={
          <>
            Mitra industri <strong>{formData.name || '(nama belum diisi)'}</strong> akan
            didaftarkan ke sistem. Pastikan data yang dimasukkan sudah benar.
          </>
        }
      />
    </div>
  );
}

// ==========================================
// FORM SECTION
// ==========================================
interface FormSectionProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

function FormSection({ icon, title, children }: FormSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
        <div className="text-zinc-500 dark:text-zinc-400">{icon}</div>
        <span className="text-[12px] font-semibold uppercase tracking-wider">
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

// ==========================================
// FORM INPUT
// ==========================================
interface FormInputProps {
  label: string;
  required?: boolean;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

function FormInput({
  label,
  required = false,
  placeholder,
  value,
  onChange,
  error,
}: FormInputProps) {
  return (
    <div className="space-y-2">
      <label className="block text-[12px] text-zinc-700 dark:text-zinc-300 font-medium">
        {label}
        {required && <span className="text-rose-600"> *</span>}
      </label>
      <input
        type="text"
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-3 text-[13px] bg-white dark:bg-zinc-900 border rounded-xl focus:outline-none focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-colors ${
          error ? 'border-rose-400' : 'border-zinc-300 dark:border-zinc-700'
        }`}
      />
      {error && (
        <span className="text-[11px] text-rose-600 dark:text-rose-400 block">{error}</span>
      )}
    </div>
  );
}

'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import ConfirmDialog from '../../components/ConfirmDialog';
import { CompanyPayload, getCompany, updateCompany } from '@/lib/admin';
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
    <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01" />
    <path d="M16 6h.01" />
    <path d="M12 6h.01" />
    <path d="M12 10h.01" />
    <path d="M12 14h.01" />
    <path d="M16 10h.01" />
    <path d="M16 14h.01" />
    <path d="M8 10h.01" />
    <path d="M8 14h.01" />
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
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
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

const SaveIcon = () => (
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
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

// ==========================================
// FORM EDIT COMPONENT
// ==========================================
function EditForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const companyId = searchParams.get('id');

  // Loading diinisialisasi true bila ada ID: fetch berjalan saat komponen dimuat.
  const [loading, setLoading] = useState(!!companyId);
  const [loadError, setLoadError] = useState<string | null>(
    companyId ? null : 'ID mitra tidak ditemukan pada URL.'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<PartnerFormData>({
    name: '',
    address: '',
    phone: '',
    email: '',
    supervisorName: '',
  });

  // State dialog konfirmasi sebelum PUT dikirim
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /** Muat detail perusahaan dari GET /api/companies/{id}. */
  useEffect(() => {
    if (!companyId) return;

    let active = true;

    getCompany(companyId)
      .then((company) => {
        if (!active) return;
        setFormData({
          name: company.name ?? '',
          address: company.address ?? '',
          phone: company.phone ?? '',
          email: company.email ?? '',
          supervisorName: company.supervisor_name ?? '',
        });
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            extractApiError(error, 'Gagal memuat data mitra. Mungkin data tidak ditemukan.')
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [companyId]);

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

  /** Baru setelah admin menekan "Ya, Simpan" request PUT dikirim. */
  const handleConfirmSubmit = async () => {
    if (!companyId) return;

    setSubmitting(true);

    const payload: CompanyPayload = {
      name: formData.name,
      address: formData.address || null,
      phone: formData.phone || null,
      email: formData.email || null,
      supervisor_name: formData.supervisorName || null,
    };

    try {
      await updateCompany(companyId, payload);
      router.push('/admin/industri');
    } catch (error) {
      setConfirmOpen(false);
      if (isForbidden(error)) {
        setFormError('Akses ditolak: hanya admin yang dapat mengubah data mitra industri.');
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

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-8 lg:px-10 py-16 text-center text-[13px] text-zinc-500 dark:text-zinc-400 animate-pulse">
        Memuat data mitra industri…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-5xl mx-auto px-8 lg:px-10 space-y-6">
        <Link
          href="/admin/industri"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all"
        >
          <ArrowLeftIcon />
          <span>Kembali</span>
        </Link>
        <div className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 rounded-lg px-4 py-3 text-[13px] text-rose-700 dark:text-rose-300">
          {loadError}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-8 lg:px-10 pt-0 pb-16 space-y-8">
      {/* ==========================================
          HEADER
      ========================================== */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div className="text-[13px] text-zinc-500 dark:text-zinc-400">
          Admin
          <span className="mx-1.5 text-zinc-400 dark:text-zinc-500">/</span>
          Mitra Industri
          <span className="mx-1.5 text-zinc-400 dark:text-zinc-500">/</span>
          <span className="text-zinc-900 dark:text-zinc-100">Edit Mitra</span>
        </div>

        <h1 className="text-2xl font-bold text-blue-950 dark:text-blue-100 tracking-tight mt-1.5">
          Edit Mitra Industri
        </h1>

        <p className="text-[13px] text-zinc-600 dark:text-zinc-400 mt-1">
          Perbarui data perusahaan mitra dan informasi pembimbing Praktek Kerja Lapangan (PKL).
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
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100">
              Informasi Mitra Industri
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
              Ubah rincian profil perusahaan dan kontak pembimbing.
            </p>
          </div>
          <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 rounded-md">
            ID: {companyId}
          </span>
        </div>

        {/* ==========================================
            FORM CONTENT
        ========================================== */}
        <div className="p-6 space-y-7">
          {/* ==========================================
              PROFIL PERUSAHAAN
          ========================================== */}
          <FormSection
            icon={<BuildingIcon />}
            title="Profil Perusahaan"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                label="Nama Perusahaan"
                required
                placeholder="Contoh: PT Tech Innovation Indonesia"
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
                placeholder="Contoh: Jl. Soekarno Hatta No. 456"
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
                label="Nama Pembimbing"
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
            <SaveIcon />
            <span>
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </span>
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
            Perubahan pada data mitra industri{' '}
            <strong>{formData.name || '(nama belum diisi)'}</strong> akan disimpan
            ke sistem. Pastikan data yang dimasukkan sudah benar.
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

// ==========================================
// MAIN EXPORT WITH SUSPENSE
// ==========================================
export default function EditMitraPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-[13px] text-zinc-500 dark:text-zinc-400 animate-pulse">
          Memuat halaman edit...
        </div>
      }
    >
      <EditForm />
    </Suspense>
  );
}

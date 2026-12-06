/**
 * Klien API khusus role Admin (HADIRIN_BE).
 *
 * Semua fungsi melewati `lib/api` sehingga header `Authorization: Bearer`
 * terlampir otomatis pada setiap request. Endpoint di balik fungsi-fungsi
 * ini dilindungi `role:admin` di backend — token non-admin akan ditolak
 * dengan 403.
 */

import api from './api';

// ==========================================
// TIPE DATA
// ==========================================

export interface AdminCompany {
  id: number;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  supervisor_name: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface AdminStudentUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface AdminStudent {
  id: number;
  user_id: number;
  company_id: number;
  nis: string;
  phone: string | null;
  major: string;
  start_date: string | null;
  end_date: string | null;
  user: AdminStudentUser;
  company: AdminCompany | null;
}

export interface AdminDashboardData {
  total_students: number;
  total_supervisors: number;
  total_attendances: number;
  pending_attendances: number;
  approved_attendances: number;
  rejected_attendances: number;
}

export interface StudentPayload {
  name: string;
  email: string;
  /** Wajib saat membuat siswa baru; dikosongkan saat memperbarui. */
  password?: string;
  password_confirmation?: string;
  nis: string;
  phone?: string | null;
  major: string;
  company_id: number | string;
  start_date?: string | null;
  end_date?: string | null;
}

export interface CompanyPayload {
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  supervisor_name?: string | null;
}

interface Envelope<T> {
  success?: boolean;
  message?: string;
  data: T;
}

// ==========================================
// DASHBOARD
// ==========================================

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const response = await api.get<Envelope<AdminDashboardData>>(
    '/dashboard/admin'
  );
  return response.data.data;
}

// ==========================================
// MANAJEMEN SISWA
// ==========================================

export async function getStudents(): Promise<AdminStudent[]> {
  const response = await api.get<Envelope<AdminStudent[]>>('/students');
  return response.data.data;
}

export async function getStudent(
  id: number | string
): Promise<AdminStudent> {
  const response = await api.get<Envelope<AdminStudent>>(`/students/${id}`);
  return response.data.data;
}

export async function createStudent(
  payload: StudentPayload
): Promise<AdminStudent> {
  const response = await api.post<Envelope<AdminStudent>>(
    '/students',
    payload
  );
  return response.data.data;
}

export async function updateStudent(
  id: number | string,
  payload: StudentPayload
): Promise<AdminStudent> {
  const response = await api.put<Envelope<AdminStudent>>(
    `/students/${id}`,
    payload
  );
  return response.data.data;
}

export async function deleteStudent(id: number | string): Promise<void> {
  await api.delete(`/students/${id}`);
}

// ==========================================
// MANAJEMEN MITRA INDUSTRI
// ==========================================

export async function getCompanies(): Promise<AdminCompany[]> {
  const response = await api.get<Envelope<AdminCompany[]>>('/companies');
  return response.data.data;
}

export async function getCompany(
  id: number | string
): Promise<AdminCompany> {
  const response = await api.get<Envelope<AdminCompany>>(`/companies/${id}`);
  return response.data.data;
}

export async function createCompany(
  payload: CompanyPayload
): Promise<AdminCompany> {
  const response = await api.post<Envelope<AdminCompany>>(
    '/companies',
    payload
  );
  return response.data.data;
}

export async function updateCompany(
  id: number | string,
  payload: CompanyPayload
): Promise<AdminCompany> {
  const response = await api.put<Envelope<AdminCompany>>(
    `/companies/${id}`,
    payload
  );
  return response.data.data;
}

export async function deleteCompany(id: number | string): Promise<void> {
  await api.delete(`/companies/${id}`);
}

// ==========================================
// HELPER FORMAT
// ==========================================

/** Format tanggal ISO (YYYY-MM-DD) ke bahasa Indonesia, mis. "1 Jul 2026". */
export function formatDate(
  iso: string | null | undefined
): string {
  if (!iso) return '-';

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Status PKL diturunkan dari periode tanggal karena backend tidak
 * menyimpan kolom status siswa secara eksplisit.
 */
export function deriveStudentStatus(
  student: Pick<AdminStudent, 'start_date' | 'end_date'>
): 'Aktif' | 'Selesai' | 'Menunggu' {
  const today = new Date().toISOString().slice(0, 10);

  if (student.start_date && student.start_date > today) return 'Menunggu';
  if (student.end_date && student.end_date < today) return 'Selesai';
  return 'Aktif';
}

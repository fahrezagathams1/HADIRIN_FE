'use client';

/**
 * Provider otentikasi sisi klien.
 *
 * - Saat aplikasi dimuat, bila cookie token ada, panggil GET /api/me untuk
 *   menghidrasi data user (token mungkin sudah dicabut di server).
 * - login(): POST /api/login, simpan session, redirect penuh ke area role.
 * - logout(): POST /api/logout, hapus cookie, kembali ke halaman login.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import api from '@/lib/api';
import {
  ROUTE_BY_ROLE,
  User,
  clearSession,
  getToken,
  saveSession,
} from '@/lib/auth';

interface AuthContextValue {
  /** Data user yang sedang login, atau null bila belum terhidrasi/tamu. */
  user: User | null;
  /** True saat status otentikasi masih dicek pada pemuatan pertama. */
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  /**
   * Selalu mulai dengan loading=true — termasuk saat render server — supaya
   * output SSR dan render hidrasi pertama di klien identik (mencegah
   * hydration mismatch). Effect segera menyelesaikan status: tanpa token →
   * loading=false; ada token → setelah GET /me selesai.
   */
  const [loading, setLoading] = useState(true);

  /** Hidrasi data user dari endpoint /me saat ada token. */
  useEffect(() => {
    let active = true;
    const token = getToken();

    const settle = () => {
      if (active) setLoading(false);
    };

    if (!token) {
      // Tidak ada token: status selesai. Difer ke mikrotask supaya jalur ini
      // sama asynchronous dengan jalur fetch (hindari setState sinkron di effect).
      Promise.resolve().then(settle);
      return () => {
        active = false;
      };
    }

    api
      .get<{ success: boolean; data: User }>('/me')
      .then((response) => {
        if (active) setUser(response.data.data);
      })
      .catch(() => clearSession())
      .finally(settle);

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<{
      success: boolean;
      message: string;
      data: { user: User; token: string };
    }>('/login', { email, password });

    const { user: loggedIn, token } = response.data.data;
    saveSession(token, loggedIn.role);
    setUser(loggedIn);

    // Navigasi penuh: proxy melihat cookie baru dan menjaga area role.
    window.location.href = ROUTE_BY_ROLE[loggedIn.role];
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/logout');
    } catch {
      // Token mungkin sudah tidak valid; tetap bersihkan sesi lokal.
    }
    clearSession();
    setUser(null);
    window.location.href = '/';
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth wajib dipakai di dalam <AuthProvider>.');
  }
  return context;
}

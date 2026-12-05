'use client';

import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      // login() menyimpan sesi lalu mengarahkan browser ke area role
      // (admin → /admin, siswa → /dashboard, supervisor → /mentor).
      await login(email, password);
    } catch {
      setError('Email atau kata sandi salah. Periksa kembali kredensial Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F5] dark:bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">

        {/* LOGO HADIRIN & HEADER */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-xl bg-blue-900 border border-blue-800 flex items-center justify-center">
            <span className="text-xl font-black text-white tracking-tighter">H</span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-blue-950 dark:text-blue-100 tracking-tight">Masuk Sistem PKL</h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">Masuk ke akun Anda</p>
          </div>
        </div>

        {/* PESAN ERROR */}
        {error && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950 text-[12px] text-rose-700 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        {/* FORM LOGIN */}
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[12px] text-zinc-600 dark:text-zinc-400 font-medium">
              Email <span className="text-rose-600 dark:text-rose-400">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@gmail.com"
              autoComplete="email"
              className="w-full px-4 py-3 text-[13px] bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:outline-none focus:border-blue-700 dark:focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors font-sans"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[12px] text-zinc-600 dark:text-zinc-400 font-medium">
              Kata Sandi <span className="text-rose-600 dark:text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full px-4 py-3 pl-4 pr-10 text-[13px] bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl focus:outline-none focus:border-blue-700 dark:focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 rounded transition-colors"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-900 text-white hover:bg-blue-800 border border-blue-800 transition-colors text-[13px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Memproses…' : 'Masuk'}
          </button>
        </form>

        {/* PESAN BANTUAN ADMIN */}
        <div className="text-center pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Lupa kata sandi? Hubungi <span className="text-blue-700 dark:text-blue-400 font-medium">Admin</span> untuk mengatur ulang.
          </p>
        </div>

      </div>
    </div>
  );
}

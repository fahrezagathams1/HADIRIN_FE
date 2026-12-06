'use client';

/**
 * Dialog konfirmasi generik untuk aksi tulis (Create/Update/Delete).
 *
 * Request API TIDAK boleh dikirim sebelum admin menekan tombol konfirmasi
 * pada dialog ini — panggil `onConfirm` hanya dari sini, dan biarkan komponen
 * induk yang melakukan request.
 */

import React, { useEffect } from 'react';

type Tone = 'primary' | 'danger';

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: Tone;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title = 'Apakah Anda yakin?',
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  tone = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // Tutup dengan tombol Escape (kecuali sedang memproses request).
  useEffect(() => {
    if (!open || loading) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const confirmToneClass =
    tone === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 border-rose-700'
      : 'bg-blue-900 hover:bg-blue-800 border-blue-800';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={loading ? undefined : onCancel}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4">
        <h2
          id="confirm-dialog-title"
          className="text-base font-bold text-zinc-900 dark:text-zinc-100"
        >
          {title}
        </h2>

        <div className="text-[13px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {message}
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 text-[13px] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            autoFocus
            className={`px-4 py-2 rounded-lg text-white text-[13px] font-semibold transition-colors border disabled:opacity-60 disabled:cursor-not-allowed ${confirmToneClass}`}
          >
            {loading ? 'Memproses…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

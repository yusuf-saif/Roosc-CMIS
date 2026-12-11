import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { AlertTriangle, BellRing, CheckCircle2, X } from 'lucide-react';

interface FlashProps {
  flash?: {
    success?: string | null;
    error?: string | null;
    warning?: string | null;
  };
}

interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'warning' | 'realtime';
  title?: string;
  message: string;
}

export function GlobalToastBanner() {
  const { flash } = usePage<FlashProps>().props;
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = (toast: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6500);
  };

  useEffect(() => {
    if (flash?.success) {
      pushToast({ type: 'success', message: flash.success });
    }
    if (flash?.error) {
      pushToast({ type: 'error', message: flash.error });
    }
    if (flash?.warning) {
      pushToast({ type: 'warning', message: flash.warning });
    }
  }, [flash?.success, flash?.error, flash?.warning]);

  useEffect(() => {
    const echo = (window as unknown as { Echo?: { private: (ch: string) => { listen: (ev: string, cb: (data: { title: string; message: string }) => void) => void } } }).Echo;
    if (!echo) return;

    const channel = echo.private('roosc.portfolio');
    channel.listen('.portfolio.alert', (payload: { title: string; message: string }) => {
      pushToast({
        type: 'realtime',
        title: payload.title,
        message: payload.message,
      });
    });
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex max-w-md flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs shadow-lg backdrop-blur ${
            t.type === 'error'
              ? 'border-rose-200 bg-rose-50/95 text-rose-900 dark:border-rose-900 dark:bg-rose-950/95 dark:text-rose-100'
              : t.type === 'warning'
                ? 'border-amber-200 bg-amber-50/95 text-amber-900 dark:border-amber-900 dark:bg-amber-950/95 dark:text-amber-100'
                : t.type === 'realtime'
                  ? 'border-sky-300 bg-sky-900/95 text-white'
                  : 'border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/95 dark:text-emerald-100'
          }`}
        >
          {t.type === 'error' || t.type === 'warning' ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : t.type === 'realtime' ? (
            <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <div className="flex-1">
            {t.title && <p className="font-bold">{t.title}</p>}
            <p className="leading-relaxed">{t.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
            className="opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

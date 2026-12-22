import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useToastStore } from '../store/useToastStore';
import type { ToastItem } from '../types';
import { cn } from '../utils/format';

const VARIANT_STYLES: Record<
  ToastItem['variant'],
  { icon: typeof CheckCircle2; iconWrap: string }
> = {
  success: { icon: CheckCircle2, iconWrap: 'bg-success-soft text-success' },
  info: { icon: Info, iconWrap: 'bg-info-soft text-info' },
  error: { icon: AlertTriangle, iconWrap: 'bg-danger-soft text-danger' },
};

export function NotificationToast() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);

  if (toasts.length === 0) return null;

  return createPortal(
    <div
      className="pointer-events-none fixed inset-x-4 bottom-20 z-[100] flex flex-col gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[370px]"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.variant];
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full animate-toast-in items-start gap-3 rounded-xl border border-line bg-white p-3.5 shadow-lift"
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                style.iconWrap,
              )}
            >
              <Icon size={17} strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-[13.5px] font-medium leading-snug text-ink">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="focus-ring -mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#9B9A92] transition-colors hover:bg-[#F2F0EA] hover:text-ink"
              aria-label="Закрыть уведомление"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}

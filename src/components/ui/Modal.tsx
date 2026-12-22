import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useEscapeKey, useLockBodyScroll } from '../../hooks/useOverlay';
import { cn } from '../../utils/format';

const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-3xl',
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: keyof typeof SIZES;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  actions,
  children,
  footer,
  size = 'md',
}: ModalProps) {
  useLockBodyScroll(open);
  useEscapeKey(onClose, open);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  const hasHeader = Boolean(title || description || actions);

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Диалоговое окно'}
    >
      <div
        className="absolute inset-0 animate-fade-in bg-ink/45"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative flex max-h-[92dvh] w-full animate-drawer-up flex-col overflow-hidden rounded-t-2xl border border-line bg-white shadow-dialog sm:animate-scale-in sm:rounded-2xl',
          SIZES[size],
        )}
      >
        {hasHeader && (
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
            <div className="min-w-0">
              {title && (
                <h2 className="font-display text-[19px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{description}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {actions}
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-[#F2F0EA] hover:text-ink"
                aria-label="Закрыть окно"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-line bg-[#FBFAF7] px-5 py-4 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

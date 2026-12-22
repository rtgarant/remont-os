import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/format';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'px-4 py-7' : 'px-4 py-12',
        className,
      )}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line/70 bg-[#F4F2EC] text-[#77766F]">
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <p className="mt-3.5 font-display text-[15.5px] font-semibold tracking-[-0.01em] text-ink">
        {title}
      </p>
      {description && (
        <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

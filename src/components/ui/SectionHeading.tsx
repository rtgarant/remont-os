import type { ReactNode } from 'react';
import { cn } from '../../utils/format';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}

/** Заголовок секции внутри карточки: слева название и подпись, справа — действие. */
export function SectionHeading({ title, subtitle, action, className }: SectionHeadingProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h2 className="font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink sm:text-[18px]">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

import { cn } from '../utils/format';

interface BrandProps {
  className?: string;
}

export function Brand({ className }: BrandProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-cream">
        <svg viewBox="0 0 32 32" className="h-[22px] w-[22px]" aria-hidden="true">
          <path
            d="M8 24V8h9c3.7 0 6 2.1 6 5.2 0 2.3-1.3 4.1-3.5 4.8L23.6 24h-4.5l-3.4-5.1h-3.2V24H8Zm4.5-8.4h4.2c1.5 0 2.4-.8 2.4-2s-.9-2-2.4-2h-4.2v4Z"
            fill="#20211F"
          />
        </svg>
      </span>
      <span className="font-display text-[13.5px] font-semibold uppercase tracking-[0.13em] text-cream">
        REMONT <span className="text-cream/50">OS</span>
      </span>
    </span>
  );
}

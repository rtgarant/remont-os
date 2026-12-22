import type { LucideIcon } from 'lucide-react';
import type { BadgeTone } from '../../utils/status';
import { cn } from '../../utils/format';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'border-[#D5E4DA] bg-success-soft text-[#335B44]',
  warning: 'border-[#EDDFC7] bg-warning-soft text-[#7C551F]',
  danger: 'border-[#EFD7D3] bg-danger-soft text-[#8B3C33]',
  info: 'border-[#D8E2E9] bg-info-soft text-[#40576A]',
  neutral: 'border-[#E6E3DB] bg-[#F3F1EC] text-[#66665F]',
  accent: 'border-[#D3E0D8] bg-forest-soft text-forest',
  dark: 'border-white/15 bg-white/10 text-cream',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
  neutral: 'bg-[#99988F]',
  accent: 'bg-forest',
  dark: 'bg-[#D8C7A2]',
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  icon?: LucideIcon;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusBadge({
  label,
  tone = 'neutral',
  dot = true,
  icon: Icon,
  size = 'sm',
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium leading-none',
        size === 'sm' ? 'px-2.5 py-[5px] text-[11px]' : 'px-3 py-1.5 text-xs',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {Icon ? (
        <Icon size={12} strokeWidth={2.2} aria-hidden="true" />
      ) : dot ? (
        <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT_CLASSES[tone])} aria-hidden="true" />
      ) : null}
      {label}
    </span>
  );
}

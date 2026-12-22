import { cn, initials } from '../../utils/format';

type AvatarTone = 'forest' | 'cream' | 'amber' | 'blue' | 'stone' | 'success';

const TONE_CLASSES: Record<AvatarTone, string> = {
  forest: 'bg-forest text-cream',
  cream: 'border border-line bg-cream text-ink',
  amber: 'bg-warning-soft text-warning',
  blue: 'bg-info-soft text-info',
  stone: 'bg-[#ECE9E1] text-[#66665F]',
  success: 'bg-success-soft text-success',
};

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-[9.5px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-[13px]',
  lg: 'h-12 w-12 text-sm',
};

interface AvatarProps {
  name: string;
  tone?: AvatarTone;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

export function Avatar({ name, tone = 'forest', size = 'md', className }: AvatarProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-display font-semibold tracking-[0.02em]',
        TONE_CLASSES[tone],
        SIZE_CLASSES[size],
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

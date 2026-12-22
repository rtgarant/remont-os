import { cn } from '../../utils/format';
import type { ProgressTone } from '../../utils/status';

const TONE_CLASSES: Record<ProgressTone, string> = {
  forest: 'bg-forest',
  cream: 'bg-[#EFE9D9]',
  success: 'bg-success',
  info: 'bg-info',
  warning: 'bg-warning',
  neutral: 'bg-[#C9C5BA]',
};

const HEIGHT_CLASSES = {
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-2.5',
};

interface ProgressBarProps {
  value: number;
  tone?: ProgressTone;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
  trackClassName?: string;
  fillClassName?: string;
}

export function ProgressBar({
  value,
  tone = 'forest',
  size = 'md',
  label,
  className,
  trackClassName,
  fillClassName,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-full bg-[#ECE9E1]',
        HEIGHT_CLASSES[size],
        trackClassName,
        className,
      )}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-label={label ?? 'Прогресс выполнения'}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-700 ease-out',
          TONE_CLASSES[tone],
          fillClassName,
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

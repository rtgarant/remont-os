import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/format';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline' | 'soft';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-transparent bg-forest text-cream hover:bg-forest-hover active:bg-forest-hover',
  secondary:
    'border border-line bg-white text-ink hover:border-[#D2CEC3] hover:bg-[#FBFAF7] active:bg-[#F5F3EE]',
  ghost: 'border border-transparent text-[#63635D] hover:bg-[#EFEDE7] hover:text-ink',
  danger: 'border border-transparent bg-danger text-white hover:bg-[#8E3E35]',
  'danger-outline':
    'border border-[#EFD7D3] bg-white text-danger hover:border-[#E3C5C0] hover:bg-danger-soft',
  soft: 'border border-transparent bg-forest-soft text-forest hover:bg-[#DDE8E1]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[12.5px]',
  md: 'h-10 px-4 text-[13.5px]',
  lg: 'h-11 rounded-xl px-5 text-sm',
  icon: 'h-10 w-10',
  'icon-sm': 'h-8 w-8 rounded-lg',
};

export function buttonClasses(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}): string {
  const { variant = 'primary', size = 'md', className } = options ?? {};
  return cn('btn-base', VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

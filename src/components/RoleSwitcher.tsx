import { HardHat, UserRound } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import type { Role } from '../types';
import { cn } from '../utils/format';

const OPTIONS: Array<{
  role: Role;
  label: string;
  to: string;
  title: string;
  icon: typeof UserRound;
}> = [
  {
    role: 'client',
    label: 'Клиент',
    to: '/client',
    title: 'Кабинет клиента — обзор ремонта',
    icon: UserRound,
  },
  {
    role: 'worker',
    label: 'Рабочий',
    to: '/worker',
    title: 'Кабинет рабочего — задачи и фотоотчёты',
    icon: HardHat,
  },
];

interface RoleSwitcherProps {
  fullWidth?: boolean;
  className?: string;
}

export function RoleSwitcher({ fullWidth = false, className }: RoleSwitcherProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const setRole = useAppStore((state) => state.setRole);

  const activeRole: Role = pathname.startsWith('/worker') ? 'worker' : 'client';

  return (
    <div
      className={cn(
        'inline-flex rounded-[10px] bg-[#2C2E2B] p-0.5',
        fullWidth && 'flex w-full',
        className,
      )}
      role="group"
      aria-label="Просмотр от лица"
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        const active = activeRole === option.role;
        return (
          <button
            key={option.role}
            type="button"
            title={option.title}
            aria-pressed={active}
            onClick={() => {
              if (active && pathname === option.to) return;
              setRole(option.role);
              navigate(option.to);
            }}
            className={cn(
              'inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F211F]',
              fullWidth && 'flex-1',
              active
                ? 'bg-cream text-ink shadow-sm'
                : 'text-white/55 hover:bg-white/5 hover:text-white',
            )}
          >
            <Icon size={14} strokeWidth={2} aria-hidden="true" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

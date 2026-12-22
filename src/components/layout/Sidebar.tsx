import { Building2, Clock3 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { CLIENT, WORKER } from '../../data/seed';
import type { Role } from '../../types';
import { cn } from '../../utils/format';
import { Avatar } from '../ui/Avatar';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
  badgeTone?: 'forest' | 'amber';
  description?: string;
}

interface SidebarProps {
  items: NavItem[];
  role: Role;
}

export function Sidebar({ items, role }: SidebarProps) {
  const isClient = role === 'client';
  const person = isClient ? CLIENT : WORKER;

  return (
    <aside className="sticky top-12 hidden h-[calc(100vh-3rem)] w-[248px] shrink-0 flex-col overflow-y-auto border-r border-line bg-[#F3F1EB] lg:flex">
      <div className="p-4 pb-2">
        <div className="rounded-xl border border-line bg-white p-3 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
              Объект
            </span>
            <Building2 size={14} className="text-[#A09F97]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-display text-[14px] font-semibold tracking-[-0.01em] text-ink">
            Квартира №124
          </p>
          <p className="mt-0.5 text-[11.5px] text-muted">ЖК «Архитектор» · 68 м²</p>
        </div>
      </div>

      <div className="px-3">
        <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#9B9A92]">
          {isClient ? 'Кабинет клиента' : 'Кабинет рабочего'}
        </p>
        <nav className="space-y-0.5" aria-label={isClient ? 'Разделы кабинета клиента' : 'Разделы кабинета рабочего'}>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'focus-ring group flex items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-[13.5px] transition-colors duration-150',
                    isActive
                      ? 'border-line/80 bg-white font-medium text-ink shadow-card'
                      : 'border-transparent text-[#66665F] hover:bg-white/60 hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={17}
                      strokeWidth={isActive ? 2.1 : 1.8}
                      className={cn(
                        'shrink-0 transition-colors',
                        isActive ? 'text-forest' : 'text-[#8B8A83] group-hover:text-[#5F5F59]',
                      )}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={cn(
                          'inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10.5px] font-semibold tabular-nums',
                          item.badgeTone === 'amber'
                            ? 'border border-[#EDDFC7] bg-warning-soft text-[#7C551F]'
                            : 'bg-forest text-cream',
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto space-y-3 p-4 pt-6">
        {!isClient && (
          <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-[12px] text-[#5F5F59]">
            <Clock3 size={15} className="shrink-0 text-forest" aria-hidden="true" />
            <span>
              Смена сегодня: <span className="font-medium text-ink">09:00–19:00</span>
            </span>
          </div>
        )}
        <div className="flex items-center gap-3 px-1">
          <Avatar name={person.name} tone={isClient ? 'cream' : 'forest'} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink">{person.name}</p>
            <p className="truncate text-[11.5px] text-muted">
              {isClient ? 'Владелец квартиры' : 'Мастер-универсал'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

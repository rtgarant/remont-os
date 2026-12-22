import { ChevronRight, Ellipsis, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import { useEscapeKey, useLockBodyScroll } from '../../hooks/useOverlay';
import { cn } from '../../utils/format';
import type { NavItem } from './Sidebar';

interface MobileNavProps {
  items: NavItem[];
  extraItems?: NavItem[];
}

export function MobileNav({ items, extraItems = [] }: MobileNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const { pathname } = useLocation();

  useLockBodyScroll(moreOpen);
  useEscapeKey(() => setMoreOpen(false), moreOpen);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  const extraActive = extraItems.some(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  const extraBadge = extraItems.reduce((sum, item) => sum + (item.badge ?? 0), 0);
  const columns = items.length + (extraItems.length > 0 ? 1 : 0);

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-safe shadow-[0_-4px_18px_rgba(32,33,31,0.06)] lg:hidden"
        aria-label="Основная навигация"
      >
        <div
          className="mx-auto grid h-16 max-w-xl"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest/35"
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'relative flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-150',
                        isActive ? 'bg-forest-soft text-forest' : 'text-[#8B8A83]',
                      )}
                    >
                      <Icon
                        size={19}
                        strokeWidth={isActive ? 2.15 : 1.8}
                        aria-hidden="true"
                      />
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span
                          className={cn(
                            'absolute -right-0.5 -top-1 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[9.5px] font-semibold tabular-nums ring-2 ring-white',
                            item.badgeTone === 'amber'
                              ? 'bg-warning text-white'
                              : 'bg-forest text-cream',
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        'max-w-full truncate px-0.5 text-[10.5px] leading-none',
                        isActive ? 'font-medium text-ink' : 'text-[#8B8A83]',
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}

          {extraItems.length > 0 && (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              className="relative flex flex-col items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest/35"
            >
              <span
                className={cn(
                  'relative flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-150',
                  extraActive ? 'bg-forest-soft text-forest' : 'text-[#8B8A83]',
                )}
              >
                <Ellipsis size={19} strokeWidth={extraActive ? 2.15 : 1.8} aria-hidden="true" />
                {extraBadge > 0 && (
                  <span className="absolute -right-0.5 -top-1 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-warning px-1 text-[9.5px] font-semibold tabular-nums text-white ring-2 ring-white">
                    {extraBadge}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  'text-[10.5px] leading-none',
                  extraActive ? 'font-medium text-ink' : 'text-[#8B8A83]',
                )}
              >
                Ещё
              </span>
            </button>
          )}
        </div>
      </nav>

      {moreOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Дополнительные разделы"
          >
            <div
              className="absolute inset-0 animate-fade-in bg-ink/40"
              onClick={() => setMoreOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 animate-drawer-up rounded-t-2xl border-t border-line bg-canvas shadow-dialog">
              <div className="mx-auto max-w-xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
                <div className="mx-auto h-1 w-9 rounded-full bg-[#D7D3C9]" aria-hidden="true" />
                <div className="mt-3 flex items-center justify-between px-1">
                  <p className="font-display text-[17px] font-semibold tracking-[-0.015em] text-ink">
                    Все разделы
                  </p>
                  <button
                    type="button"
                    onClick={() => setMoreOpen(false)}
                    className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-[#EAE8E1] hover:text-ink"
                    aria-label="Закрыть меню"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-2 space-y-1">
                  {extraItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setMoreOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'focus-ring flex items-center gap-3 rounded-xl border px-3 py-3 transition-colors',
                            isActive
                              ? 'border-line bg-white shadow-card'
                              : 'border-transparent hover:bg-white/70',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span
                              className={cn(
                                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                                isActive
                                  ? 'border-[#D3E0D8] bg-forest-soft text-forest'
                                  : 'border-line bg-white text-[#6A6A63]',
                              )}
                            >
                              <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-medium text-ink">
                                {item.label}
                              </span>
                              {item.description && (
                                <span className="mt-0.5 block text-[12px] text-muted">
                                  {item.description}
                                </span>
                              )}
                            </span>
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
                            <ChevronRight
                              size={16}
                              className="shrink-0 text-[#B3B0A7]"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

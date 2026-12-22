import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { MobileNav } from '../components/layout/MobileNav';
import { Sidebar, type NavItem } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { useAppStore } from '../store/useAppStore';
import type { Role } from '../types';

interface AppShellProps {
  role: Role;
  navItems: NavItem[];
  mobileItems: NavItem[];
  mobileExtraItems?: NavItem[];
}

/** Общий каркас кабинета: верхняя панель, боковое меню, контент и мобильная навигация. */
export function AppShell({ role, navItems, mobileItems, mobileExtraItems }: AppShellProps) {
  const setRole = useAppStore((state) => state.setRole);

  useEffect(() => {
    setRole(role);
  }, [role, setRole]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <TopBar />
      <div className="flex flex-1">
        <Sidebar items={navItems} role={role} />
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1500px] px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-12 xl:px-10">
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNav items={mobileItems} extraItems={mobileExtraItems} />
    </div>
  );
}

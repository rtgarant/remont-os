import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useToastStore } from '../../store/useToastStore';
import { Brand } from '../Brand';
import { RoleSwitcher } from '../RoleSwitcher';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export function TopBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const resetDemo = useAppStore((state) => state.resetDemo);
  const pushToast = useToastStore((state) => state.pushToast);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const role = pathname.startsWith('/worker') ? 'worker' : 'client';
  const homePath = role === 'worker' ? '/worker' : '/client';

  const handleReset = () => {
    setResetting(true);
    window.setTimeout(() => {
      resetDemo();
      setResetting(false);
      setResetOpen(false);
      navigate(homePath);
      pushToast({
        variant: 'info',
        title: 'Демо-данные восстановлены',
        description:
          'Задачи, фотоотчёты, сообщения и согласования вернулись к исходному состоянию.',
      });
    }, 450);
  };

  const resetButton = (withLabel: boolean) => (
    <button
      type="button"
      onClick={() => setResetOpen(true)}
      title="Сбросить демо-данные"
      aria-label="Сбросить демо-данные"
      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2 text-[12px] font-medium text-white/60 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F211F]"
    >
      <RotateCcw size={14} aria-hidden="true" />
      {withLabel && <span>Сбросить демо</span>}
    </button>
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#1F211F] text-cream">
        {/* Desktop / laptop */}
        <div className="relative hidden h-12 items-center justify-between px-5 lg:flex">
          <Link
            to={homePath}
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#1F211F]"
            aria-label="REMONT OS — на главную"
          >
            <Brand />
          </Link>

          <div className="absolute left-1/2 top-0 flex h-12 -translate-x-1/2 items-center gap-3">
            <span className="whitespace-nowrap text-[12px] text-white/40">
              Просмотр от лица:
            </span>
            <RoleSwitcher />
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.13em] text-white/40 xl:inline-flex">
              Демо-режим
            </span>
            {resetButton(true)}
          </div>
        </div>

        {/* Mobile / tablet */}
        <div className="lg:hidden">
          <div className="flex h-11 items-center justify-between px-4">
            <Link
              to={homePath}
              className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#1F211F]"
              aria-label="REMONT OS — на главную"
            >
              <Brand />
            </Link>
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border border-white/10 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.13em] text-white/40 sm:inline-flex">
                Демо-режим
              </span>
              {resetButton(false)}
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 pb-3">
            <span className="whitespace-nowrap text-[11.5px] text-white/40">
              Просмотр от лица:
            </span>
            <RoleSwitcher fullWidth />
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        loading={resetting}
        variant="danger"
        icon={RotateCcw}
        title="Сбросить демонстрационные данные?"
        description="Все изменения, которые вы успели внести — статусы задач, загруженные фото, сообщения и решения по согласованиям — вернутся к исходному состоянию."
        confirmLabel="Сбросить данные"
        cancelLabel="Оставить как есть"
      />
    </>
  );
}

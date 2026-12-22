import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useEscapeKey, useLockBodyScroll } from '../hooks/useOverlay';
import { useAppStore } from '../store/useAppStore';
import type { Photo } from '../types';
import { formatDateTime } from '../utils/format';
import { Avatar } from './ui/Avatar';

interface PhotoViewerProps {
  photos: Photo[];
  initialPhotoId: string | null;
  onClose: () => void;
}

export function PhotoViewer({ photos, initialPhotoId, onClose }: PhotoViewerProps) {
  const open = Boolean(initialPhotoId) && photos.length > 0;
  const [index, setIndex] = useState(0);
  const stages = useAppStore((state) => state.stages);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Сбрасываем индекс только при открытии нового фото, а не при каждом пересоздании массива.
  useEffect(() => {
    if (!initialPhotoId) return;
    const nextIndex = photos.findIndex((photo) => photo.id === initialPhotoId);
    setIndex(nextIndex >= 0 ? nextIndex : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPhotoId]);

  const count = photos.length;
  const goPrev = useCallback(() => {
    setIndex((current) => (current - 1 + count) % count);
  }, [count]);
  const goNext = useCallback(() => {
    setIndex((current) => (current + 1) % count);
  }, [count]);

  useLockBodyScroll(open);
  useEscapeKey(onClose, open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, goPrev, goNext]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open || !initialPhotoId) return null;

  const safeIndex = index >= 0 && index < count ? index : 0;
  const current = photos[safeIndex];
  const stage = stages.find((item) => item.id === current.stageId);
  const stageLabel = stage?.title ?? 'Материалы к согласованию';
  const authorRoleLabel =
    current.authorRole === 'foreman'
      ? 'Прораб объекта'
      : current.authorRole === 'client'
        ? 'Клиент'
        : 'Мастер на объекте';

  return (
    <div
      className="fixed inset-0 z-[80] flex animate-fade-in flex-col bg-[#141613] text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`Просмотр фотографии: ${current.comment}`}
    >
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden shrink-0 rounded-md border border-white/10 bg-white/[0.07] px-2 py-1 text-[10.5px] font-medium uppercase tracking-[0.1em] text-white/65 sm:inline-flex">
            {stageLabel}
          </span>
          <span className="truncate text-[12.5px] text-white/55">
            {formatDateTime(current.takenAt)}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="mr-1 text-[12px] tabular-nums text-white/45">
            {safeIndex + 1} / {count}
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            aria-label="Закрыть просмотр"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative flex min-h-[44vh] flex-1 items-center justify-center overflow-hidden bg-[#0F110F] p-3 sm:p-6 lg:p-8">
          <img
            key={current.id}
            src={current.url}
            alt={current.comment}
            draggable={false}
            className="max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl"
          />

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lift transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:left-5"
                aria-label="Предыдущее фото"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lift transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:right-5"
                aria-label="Следующее фото"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <aside className="flex max-h-[42vh] w-full shrink-0 flex-col overflow-y-auto border-t border-white/10 bg-[#1A1D1A] p-5 lg:max-h-none lg:w-[340px] lg:border-l lg:border-t-0 lg:p-6">
          <span className="inline-flex w-fit rounded-md border border-white/10 bg-white/[0.06] px-2 py-1 text-[10.5px] font-medium uppercase tracking-[0.1em] text-white/60 lg:hidden">
            {stageLabel}
          </span>

          {current.workTitle && (
            <>
              <p className="mt-4 text-[10.5px] font-medium uppercase tracking-[0.15em] text-white/40 lg:mt-0">
                Вид работ
              </p>
              <p className="mt-1.5 font-display text-[19px] font-semibold leading-snug tracking-[-0.015em] text-white">
                {current.workTitle}
              </p>
            </>
          )}

          <p
            className={`text-[10.5px] font-medium uppercase tracking-[0.15em] text-white/40 ${
              current.workTitle ? 'mt-5' : 'mt-4 lg:mt-0'
            }`}
          >
            Комментарий исполнителя
          </p>
          <p className="mt-2 text-[14.5px] leading-relaxed text-white/90">{current.comment}</p>

          <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
            <Avatar name={current.author} tone="cream" size="md" />
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-medium text-white">{current.author}</p>
              <p className="mt-0.5 text-[11.5px] text-white/45">{authorRoleLabel}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-[12.5px]">
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-white/40">Дата и время</dt>
              <dd className="text-right text-white/85">{formatDateTime(current.takenAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-white/40">Этап</dt>
              <dd className="text-right text-white/85">{stageLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-white/40">Объект</dt>
              <dd className="text-right text-white/85">ЖК «Архитектор», кв. 124</dd>
            </div>
            {current.fileName && (
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-white/40">Файл</dt>
                <dd className="max-w-[190px] truncate text-right text-white/85">
                  {current.fileName}
                </dd>
              </div>
            )}
          </dl>

          <p className="mt-auto hidden pt-6 text-[11px] leading-relaxed text-white/30 lg:block">
            Используйте стрелки ← и → для перехода между фотографиями, Esc — чтобы закрыть
            просмотр.
          </p>
        </aside>
      </div>
    </div>
  );
}

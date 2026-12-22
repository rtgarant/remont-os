import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Camera,
  Clock3,
  MessageSquare,
  UserRound,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useEscapeKey, useLockBodyScroll } from '../hooks/useOverlay';
import { useAppStore } from '../store/useAppStore';
import type { StageComment } from '../types';
import {
  daysBetween,
  formatDateRange,
  formatDayHeading,
  formatMoney,
  pluralize,
  formatTime,
} from '../utils/format';
import { progressToneForStage, stageStatusMeta } from '../utils/status';
import { PhotoViewer } from './PhotoViewer';
import { Avatar } from './ui/Avatar';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';
import { ProgressBar } from './ui/ProgressBar';
import { StatusBadge } from './ui/StatusBadge';

interface StageDrawerProps {
  stageId: string | null;
  onClose: () => void;
}

function avatarToneForComment(comment: StageComment): 'forest' | 'blue' | 'cream' | 'stone' {
  const role = comment.role.toLowerCase();
  if (role.includes('прораб')) return 'blue';
  if (role.includes('мастер')) return 'forest';
  if (role.includes('клиент')) return 'cream';
  return 'stone';
}

function progressCaption(status: string, progress: number): string {
  if (status === 'completed') return 'Этап завершён и принят прорабом';
  if (status === 'review') return 'Этап передан прорабу на проверку';
  if (status === 'approval_required') return 'Перед стартом нужно ваше согласование';
  if (status === 'planned') return 'Этап ещё не начат';
  if (progress >= 100) return 'Работы завершены, идёт приёмка';
  return 'Работы идут по графику';
}

export function StageDrawer({ stageId, onClose }: StageDrawerProps) {
  const navigate = useNavigate();
  const stages = useAppStore((state) => state.stages);
  const photos = useAppStore((state) => state.photos);
  const approvals = useAppStore((state) => state.approvals);

  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const stage = stages.find((item) => item.id === stageId);
  const open = Boolean(stage);

  useLockBodyScroll(open);
  useEscapeKey(onClose, open && activePhotoId === null);

  // При смене этапа закрываем просмотрщик и возвращаем фокус на кнопку закрытия.
  useEffect(() => {
    setActivePhotoId(null);
    if (!stageId) return;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [stageId]);

  const stagePhotos = useMemo(
    () =>
      photos
        .filter((photo) => photo.stageId === stageId)
        .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime()),
    [photos, stageId],
  );

  const pendingExtra = useMemo(
    () =>
      approvals.find(
        (approval) =>
          approval.kind === 'extra' &&
          approval.status === 'pending' &&
          approval.stageId === stageId,
      ),
    [approvals, stageId],
  );

  if (!stage) return null;

  const meta = stageStatusMeta[stage.status];
  const tone = progressToneForStage(stage.status);
  const durationDays = daysBetween(stage.startDate, stage.endDate) + 1;
  const comments = [...stage.comments].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const goToApprovals = () => {
    onClose();
    navigate('/client/approvals');
  };

  return createPortal(
    <>
      <div className="fixed inset-0 z-50 animate-fade-in bg-ink/45" onClick={onClose} aria-hidden="true" />

      <section
        className="fixed inset-x-0 bottom-0 top-6 z-50 flex animate-drawer-up flex-col overflow-hidden rounded-t-2xl border border-line bg-white shadow-dialog sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:w-full sm:max-w-[560px] sm:animate-slide-in-right sm:rounded-none sm:border-y-0 sm:border-r-0"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stage-drawer-title"
      >
        {/* Шапка */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <p className="eyebrow">
              Этап {String(stage.order).padStart(2, '0')} из {stages.length}
            </p>
            <h2
              id="stage-drawer-title"
              className="mt-1.5 font-display text-[21px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[23px]"
            >
              {stage.title}
            </h2>
            <div className="mt-2.5">
              <StatusBadge label={meta.label} tone={meta.tone} size="md" />
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-[#F2F0EA] hover:text-ink"
            aria-label="Закрыть информацию об этапе"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {/* Содержимое */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {/* Прогресс */}
          <div className="rounded-xl border border-line bg-[#FBFAF7] p-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Готовность этапа
                </p>
                <p className="mt-1 text-[12.5px] leading-snug text-[#66665F]">
                  {progressCaption(stage.status, stage.progress)}
                </p>
              </div>
              <p className="font-display text-[30px] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
                {stage.progress}%
              </p>
            </div>
            <ProgressBar
              value={stage.progress}
              tone={tone}
              size="md"
              className="mt-3.5"
              label={`Готовность этапа «${stage.title}»`}
            />
          </div>

          {/* Метаданные */}
          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
            <div className="bg-white p-3.5">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                <CalendarDays size={13} aria-hidden="true" />
                Сроки
              </dt>
              <dd className="mt-1.5 text-[13px] font-medium leading-snug text-ink">
                {formatDateRange(stage.startDate, stage.endDate)}
              </dd>
            </div>
            <div className="bg-white p-3.5">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                <Clock3 size={13} aria-hidden="true" />
                Длительность
              </dt>
              <dd className="mt-1.5 text-[13px] font-medium leading-snug text-ink">
                {durationDays} {pluralize(durationDays, ['день', 'дня', 'дней'])}
              </dd>
            </div>
            <div className="bg-white p-3.5">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                <UserRound size={13} aria-hidden="true" />
                Ответственный
              </dt>
              <dd className="mt-1.5 text-[13px] font-medium leading-snug text-ink">
                {stage.responsible}
                <span className="mt-0.5 block text-[11.5px] font-normal text-muted">
                  {stage.responsibleRole}
                </span>
              </dd>
            </div>
            <div className="bg-white p-3.5">
              <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                Вклад в ремонт
              </dt>
              <dd className="mt-1.5 text-[13px] font-medium leading-snug text-ink">
                {stage.weight}% от общего объёма
              </dd>
            </div>
          </dl>

          <p className="mt-5 text-[13.5px] leading-relaxed text-[#4E4F4A]">{stage.description}</p>

          {/* Требуется согласование */}
          {stage.status === 'approval_required' && (
            <div className="mt-5 rounded-xl border border-[#EDDFC7] bg-warning-soft/70 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EDDFC7] bg-white text-warning">
                  <AlertTriangle size={17} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium leading-snug text-[#5F4219]">
                    Этап ждёт вашего согласования
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#7C551F]">
                    {pendingExtra ? (
                      <>
                        Нужно подтвердить работу «{pendingExtra.title}»
                        {pendingExtra.amount !== null
                          ? ` стоимостью ${formatMoney(pendingExtra.amount)}`
                          : ''}
                        . После решения этап автоматически перейдёт в план.
                      </>
                    ) : (
                      'Прораб подготовил расчёт дополнительных работ. После решения этап автоматически перейдёт в план.'
                    )}
                  </p>
                  <Button size="sm" className="mt-3" onClick={goToApprovals}>
                    Перейти к согласованию
                    <ArrowRight size={14} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Фотоотчёты этапа */}
          <section className="mt-7" aria-label="Фотоотчёты по этапу">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-ink">
                Фотоотчёты
              </h3>
              <span className="text-[12px] text-muted">{stagePhotos.length} фото</span>
            </div>

            {stagePhotos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-[#FBFAF7]">
                <EmptyState
                  compact
                  icon={Camera}
                  title="Фотоотчётов по этапу пока нет"
                  description="Мастер загрузит снимки после начала работ — они появятся здесь и в общем разделе «Фотоотчёты»."
                />
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {stagePhotos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoId(photo.id)}
                    aria-label={`Открыть фото: ${photo.workTitle ?? stage.title}`}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-line/70 bg-[#E8E5DD] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  >
                    <img
                      src={photo.url}
                      alt={photo.comment}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="absolute inset-x-1.5 bottom-1.5 inline-flex max-w-[calc(100%-0.75rem)] items-center truncate rounded-md bg-white px-1.5 py-1 text-[10px] font-medium leading-none text-ink shadow-sm">
                      <span className="truncate">{photo.workTitle ?? 'Фотоотчёт'}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Комментарии */}
          <section className="mt-7" aria-label="Комментарии по этапу">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-ink">
                Комментарии
              </h3>
              <span className="text-[12px] text-muted">{comments.length}</span>
            </div>

            {comments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-[#FBFAF7]">
                <EmptyState
                  compact
                  icon={MessageSquare}
                  title="Комментариев пока нет"
                  description="Здесь появятся заметки прораба и мастера о ходе работ на этапе."
                />
              </div>
            ) : (
              <ul className="space-y-3">
                {comments.map((comment) => (
                  <li
                    key={comment.id}
                    className="rounded-xl border border-line bg-white p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar
                        name={comment.author}
                        tone={avatarToneForComment(comment)}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-[13px] font-medium text-ink">
                            {comment.author}
                          </span>
                          <span className="text-[11.5px] text-muted">
                            {comment.role} · {formatDayHeading(comment.createdAt)},{' '}
                            {formatTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#4E4F4A]">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Нижняя панель */}
        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-[#FBFAF7] px-5 py-3.5 sm:px-6">
          <p className="hidden text-[12px] text-muted sm:block">
            {stagePhotos.length > 0
              ? 'Нажмите на фото, чтобы открыть его в полном размере'
              : 'Информация об этапе обновляется автоматически'}
          </p>
          <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
            Закрыть
          </Button>
        </footer>
      </section>

      <PhotoViewer
        photos={stagePhotos}
        initialPhotoId={activePhotoId}
        onClose={() => setActivePhotoId(null)}
      />
    </>,
    document.body,
  );
}

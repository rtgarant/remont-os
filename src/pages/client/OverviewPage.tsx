import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Info,
  ListChecks,
  MessageSquare,
  Phone,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FinancialSummary } from '../../components/FinancialSummary';
import { Header } from '../../components/layout/Header';
import { Avatar } from '../../components/ui/Avatar';
import { Button, buttonClasses } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { FOREMAN, OBJECT_INFO } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import type { EventType } from '../../types';
import {
  DEMO_TODAY,
  capitalize,
  cn,
  daysBetween,
  formatDateLong,
  formatDateRange,
  formatDateShort,
  formatDateTime,
  formatEventTime,
  formatMoney,
  formatWeekday,
  pluralize,
} from '../../utils/format';
import { calcOverallProgress, calcStageCounts, getCurrentStage } from '../../utils/progress';
import { progressToneForStage, stageStatusMeta } from '../../utils/status';

const EVENT_META: Record<EventType, { icon: LucideIcon; wrap: string }> = {
  photo: { icon: Camera, wrap: 'border-[#D8E2E9] bg-info-soft text-info' },
  stage: { icon: ListChecks, wrap: 'border-[#D3E0D8] bg-forest-soft text-forest' },
  approval: { icon: ClipboardCheck, wrap: 'border-[#EDDFC7] bg-warning-soft text-warning' },
  payment: { icon: Wallet, wrap: 'border-[#D5E4DA] bg-success-soft text-success' },
  message: { icon: MessageSquare, wrap: 'border-line bg-[#F5F3EE] text-[#66665F]' },
  task: { icon: CheckCheck, wrap: 'border-[#D3E0D8] bg-forest-soft text-forest' },
  system: { icon: Info, wrap: 'border-line bg-[#F5F3EE] text-[#66665F]' },
};

const VISIBLE_EVENTS_COLLAPSED = 6;

export function OverviewPage() {
  const stages = useAppStore((state) => state.stages);
  const photos = useAppStore((state) => state.photos);
  const events = useAppStore((state) => state.events);
  const approvals = useAppStore((state) => state.approvals);

  const [eventsExpanded, setEventsExpanded] = useState(false);

  const overall = calcOverallProgress(stages);
  const { total, completed } = calcStageCounts(stages);
  const currentStage = getCurrentStage(stages);
  const daysLeft = Math.max(0, daysBetween(DEMO_TODAY, OBJECT_INFO.endDate));

  const pendingExtras = approvals
    .filter((approval) => approval.kind === 'extra' && approval.status === 'pending')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const pendingExtra = pendingExtras[0];

  const latestPhotos = [...photos]
    .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime())
    .slice(0, 3);

  const visibleEvents = eventsExpanded ? events : events.slice(0, VISIBLE_EVENTS_COLLAPSED);

  let statusLine = 'Ремонт идёт по графику';
  if (currentStage) {
    if (currentStage.status === 'review') {
      statusLine = `Этап «${currentStage.title}» передан на проверку`;
    } else if (currentStage.status === 'approval_required') {
      statusLine = `Этап «${currentStage.title}» ждёт вашего согласования`;
    } else if (currentStage.status === 'completed') {
      statusLine = 'Все этапы ремонта завершены';
    } else if (currentStage.status === 'planned') {
      statusLine = `Следующий этап — «${currentStage.title}»`;
    } else {
      statusLine = `Сейчас в работе — «${currentStage.title}»`;
    }
  }

  const currentMeta = currentStage ? stageStatusMeta[currentStage.status] : null;
  const currentStagePhotos = currentStage
    ? photos.filter((photo) => photo.stageId === currentStage.id).length
    : 0;

  return (
    <>
      <Header
        eyebrow={`${capitalize(formatWeekday(DEMO_TODAY))}, ${formatDateLong(DEMO_TODAY)}`}
        title="Здравствуйте, Андрей"
        subtitle={`${statusLine}. Здесь собрано всё важное по вашему ремонту в ЖК «Архитектор».`}
        actions={
          <>
            <a
              href={FOREMAN.phoneHref}
              className={buttonClasses({ variant: 'secondary' })}
              aria-label="Позвонить прорабу Михаилу Петрову"
            >
              <Phone size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Позвонить прорабу</span>
              <span className="sm:hidden">Позвонить</span>
            </a>
            <Link to="/client/messages" className={buttonClasses()}>
              <MessageSquare size={15} aria-hidden="true" />
              Написать в чат
            </Link>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Основная колонка */}
        <div className="min-w-0 space-y-5">
          {/* Тёмный hero с прогрессом ремонта */}
          <section
            className="rounded-2xl bg-forest p-5 text-cream shadow-card sm:p-7"
            aria-label="Ход ремонта"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/50">
                Ход ремонта
              </p>
              <Link
                to="/client/stages"
                className="inline-flex items-center gap-1.5 rounded-md text-[12.5px] font-medium text-cream/75 transition-colors hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
              >
                Все этапы
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
              <span className="font-display text-[58px] font-semibold leading-[0.9] tracking-[-0.045em] text-cream tabular-nums sm:text-[68px]">
                {overall}%
              </span>
              <span className="pb-1.5 text-[13px] leading-snug text-cream/60">
                готовность квартиры
                <span className="mt-0.5 block text-[12px] text-cream/45">
                  {OBJECT_INFO.area} м² · {OBJECT_INFO.name}
                </span>
              </span>
            </div>

            <ProgressBar
              value={overall}
              tone="cream"
              size="md"
              trackClassName="bg-white/10"
              className="mt-5"
              label={`Готовность ремонта ${overall}%`}
            />
            <p className="mt-2.5 text-[12.5px] text-cream/55">
              {currentStage
                ? `Этап ${String(currentStage.order).padStart(2, '0')} из ${total} · ${currentStage.title}`
                : `Этапов всего: ${total}`}
            </p>

            <div className="mt-6 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-3">
              <div className="bg-forest px-4 py-3.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream/45">
                  Сейчас
                </p>
                <p className="mt-1.5 truncate font-display text-[16px] font-semibold tracking-[-0.01em] text-cream">
                  {currentStage?.title ?? '—'}
                </p>
                <p className="mt-1 text-[11.5px] text-cream/55">{currentMeta?.label ?? ''}</p>
              </div>
              <div className="bg-forest px-4 py-3.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream/45">
                  Завершено
                </p>
                <p className="mt-1.5 font-display text-[16px] font-semibold tracking-[-0.01em] text-cream">
                  {completed} из {total} этапов
                </p>
                <p className="mt-1 text-[11.5px] text-cream/55">по плану работ</p>
              </div>
              <div className="bg-forest px-4 py-3.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream/45">
                  До сдачи
                </p>
                <p className="mt-1.5 font-display text-[16px] font-semibold tracking-[-0.01em] text-cream">
                  {daysLeft} {pluralize(daysLeft, ['день', 'дня', 'дней'])}
                </p>
                <p className="mt-1 text-[11.5px] text-cream/55">
                  Плановая дата — {formatDateShort(OBJECT_INFO.endDate)}
                </p>
              </div>
            </div>
          </section>

          {/* Текущий этап и свежие фото */}
          <div className="grid gap-5 md:grid-cols-2">
            {currentStage && currentMeta && (
              <section className="card flex flex-col p-5" aria-label="Текущий этап">
                <div className="flex items-start justify-between gap-3">
                  <p className="eyebrow">Сейчас на объекте</p>
                  <StatusBadge label={currentMeta.label} tone={currentMeta.tone} />
                </div>
                <h3 className="mt-3 font-display text-[20px] font-semibold leading-snug tracking-[-0.02em] text-ink">
                  {currentStage.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">
                  {currentStage.description}
                </p>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="text-muted">Готовность этапа</span>
                    <span className="font-medium text-ink tabular-nums">
                      {currentStage.progress}%
                    </span>
                  </div>
                  <ProgressBar
                    value={currentStage.progress}
                    tone={progressToneForStage(currentStage.status)}
                    size="sm"
                    label={`Готовность этапа «${currentStage.title}»`}
                  />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
                  <div>
                    <dt className="text-muted">Сроки</dt>
                    <dd className="mt-0.5 font-medium leading-snug text-ink">
                      {formatDateRange(currentStage.startDate, currentStage.endDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Ответственный</dt>
                    <dd className="mt-0.5 font-medium leading-snug text-ink">
                      {currentStage.responsible}
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-line-soft pt-4">
                  <Link
                    to={`/client/stages?stage=${currentStage.id}`}
                    className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                  >
                    Открыть этап
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                  <span className="text-[12px] text-muted">{currentStagePhotos} фото</span>
                </div>
              </section>
            )}

            <section className="card flex flex-col p-5" aria-label="Свежие фотоотчёты">
              <SectionHeading
                title="Свежие фотоотчёты"
                subtitle={`${photos.length} ${pluralize(photos.length, ['снимок', 'снимка', 'снимков'])} с объекта`}
                action={
                  <Link
                    to="/client/photos"
                    className="focus-ring inline-flex items-center gap-1 rounded text-[12.5px] font-medium text-forest transition-colors hover:text-forest-hover"
                  >
                    Все фото
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                }
              />

              <div className="mt-4 grid flex-1 grid-cols-3 gap-2">
                {latestPhotos.map((photo) => (
                  <Link
                    key={photo.id}
                    to="/client/photos"
                    aria-label={`Открыть фото: ${photo.workTitle ?? 'фотоотчёт'}`}
                    className="focus-ring group relative aspect-[4/3] overflow-hidden rounded-lg border border-line/70 bg-[#E8E5DD]"
                  >
                    <img
                      src={photo.url}
                      alt={photo.comment}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                  </Link>
                ))}
              </div>

              {latestPhotos[0] && (
                <p className="mt-3.5 flex items-center gap-1.5 text-[12px] leading-snug text-muted">
                  <Clock3 size={13} className="shrink-0" aria-hidden="true" />
                  Последний отчёт — {formatDateTime(latestPhotos[0].takenAt)}
                </p>
              )}
            </section>
          </div>

          {/* История событий */}
          <section className="card p-5 sm:p-6" aria-label="История событий">
            <SectionHeading
              title="Последние события"
              subtitle="Каждое действие мастера, прораба и ваши решения фиксируются в истории объекта."
              action={
                <span className="hidden whitespace-nowrap rounded-full border border-line bg-[#FBFAF7] px-2.5 py-1 text-[11.5px] text-muted tabular-nums sm:inline-flex">
                  {events.length} {pluralize(events.length, ['событие', 'события', 'событий'])}
                </span>
              }
            />

            <ol className="mt-5">
              {visibleEvents.map((event, index) => {
                const meta = EVENT_META[event.type];
                const Icon = meta.icon;
                return (
                  <li
                    key={event.id}
                    className={cn(
                      'flex gap-3.5 pb-4',
                      index !== visibleEvents.length - 1 && 'mb-4 border-b border-line-soft',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border',
                        meta.wrap,
                      )}
                    >
                      <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-[13.5px] font-medium leading-snug text-ink">
                        {event.title}
                      </p>
                      {event.description && (
                        <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                          {event.description}
                        </p>
                      )}
                      <p className="mt-1 text-[11.5px] text-[#9B9A92]">
                        {formatEventTime(event.timestamp)}
                        {event.actor ? ` · ${event.actor}` : ''}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {events.length > VISIBLE_EVENTS_COLLAPSED && (
              <div className="flex justify-center border-t border-line-soft pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEventsExpanded((value) => !value)}
                  aria-expanded={eventsExpanded}
                >
                  {eventsExpanded ? 'Свернуть историю' : `Показать все события (${events.length})`}
                  <ChevronDown
                    size={15}
                    className={cn('transition-transform duration-200', eventsExpanded && 'rotate-180')}
                    aria-hidden="true"
                  />
                </Button>
              </div>
            )}
          </section>
        </div>

        {/* Боковая колонка */}
        <aside className="min-w-0 space-y-5">
          {pendingExtra ? (
            <section
              className="rounded-2xl border border-[#E6D5B8] bg-[#FBF7EF] p-5 shadow-card"
              aria-label="Требует вашего решения"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EDDFC7] bg-white text-warning">
                  <AlertTriangle size={19} aria-hidden="true" />
                </span>
                <StatusBadge
                  label={`${pendingExtras.length} ${pluralize(pendingExtras.length, ['решение', 'решения', 'решений'])}`}
                  tone="warning"
                />
              </div>

              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#8A6630]">
                Требует вашего решения
              </p>
              <h2 className="mt-1.5 font-display text-[19px] font-semibold leading-snug tracking-[-0.018em] text-ink">
                {pendingExtra.title}
              </h2>
              {pendingExtra.amount !== null && (
                <p className="mt-2.5 font-display text-[25px] font-semibold leading-none tracking-[-0.025em] text-ink tabular-nums">
                  {formatMoney(pendingExtra.amount)}
                  <span className="ml-2 font-sans text-[12px] font-normal tracking-normal text-muted">
                    доплата к смете
                  </span>
                </p>
              )}
              <p className="mt-3 text-[13px] leading-relaxed text-[#5B5C56]">{pendingExtra.reason}</p>
              <p className="mt-3 flex items-center gap-1.5 text-[12px] text-muted">
                <Clock3 size={13} className="shrink-0" aria-hidden="true" />
                {pendingExtra.initiator} · {formatDateLong(pendingExtra.createdAt)}
              </p>

              <Link
                to="/client/approvals"
                className={buttonClasses({ className: 'mt-5 w-full' })}
              >
                Рассмотреть
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

              {pendingExtras.length > 1 && (
                <p className="mt-3 text-center text-[12px] text-muted">
                  Ещё {pendingExtras.length - 1}{' '}
                  {pluralize(pendingExtras.length - 1, [
                    'согласование ждёт',
                    'согласования ждут',
                    'согласований ждут',
                  ])}{' '}
                  решения
                </p>
              )}
            </section>
          ) : (
            <section className="card p-5" aria-label="Согласования">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D5E4DA] bg-success-soft text-success">
                <CheckCircle2 size={19} aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-[18px] font-semibold tracking-[-0.015em] text-ink">
                Согласования в порядке
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                Все дополнительные работы и выбор материалов рассмотрены. Новые запросы появятся
                здесь.
              </p>
              <Link
                to="/client/approvals"
                className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-4' })}
              >
                История согласований
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </section>
          )}

          <section className="card p-5" aria-label="Бюджет">
            <SectionHeading
              title="Бюджет"
              action={
                <Link
                  to="/client/finances"
                  className="focus-ring inline-flex items-center gap-1 rounded text-[12.5px] font-medium text-forest transition-colors hover:text-forest-hover"
                >
                  Финансы
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              }
            />
            <div className="mt-4">
              <FinancialSummary variant="compact" />
            </div>
          </section>

          <section className="card p-5" aria-label="Ваш прораб">
            <p className="eyebrow">Ваш прораб</p>
            <div className="mt-3.5 flex items-center gap-3.5">
              <Avatar name={FOREMAN.name} tone="blue" size="lg" />
              <div className="min-w-0">
                <p className="truncate font-display text-[16px] font-semibold tracking-[-0.01em] text-ink">
                  {FOREMAN.name}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-snug text-muted">
                  Прораб объекта · на связи с 09:00 до 19:00
                </p>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              Отвечает за график, качество работ и согласования. Пишите в чат или звоните напрямую.
            </p>
            <div className="mt-4 flex gap-2">
              <a
                href={FOREMAN.phoneHref}
                className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'flex-1' })}
              >
                <Phone size={14} aria-hidden="true" />
                Позвонить
              </a>
              <Link
                to="/client/messages"
                className={buttonClasses({ size: 'sm', className: 'flex-1' })}
              >
                <MessageSquare size={14} aria-hidden="true" />
                Написать
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

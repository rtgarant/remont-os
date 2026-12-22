import { CalendarDays, Camera, ChevronRight, ListChecks, RotateCcw, UserRound } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { StageDrawer } from '../../components/StageDrawer';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { FilterChips, type FilterOption } from '../../components/ui/FilterChips';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAppStore } from '../../store/useAppStore';
import type { Stage, StageStatus } from '../../types';
import { cn, formatDateRange } from '../../utils/format';
import { calcOverallProgress, calcStageCounts, getCurrentStage } from '../../utils/progress';
import { progressToneForStage, stageStatusMeta } from '../../utils/status';

type StageFilter = 'all' | StageStatus;

const FILTER_ORDER: StageStatus[] = [
  'in_progress',
  'review',
  'approval_required',
  'completed',
  'planned',
];

function stageNumberClass(status: StageStatus): string {
  switch (status) {
    case 'completed':
      return 'border-[#D3E0D8] bg-forest-soft text-forest';
    case 'in_progress':
      return 'border-forest bg-forest text-cream';
    case 'review':
      return 'border-[#D8E2E9] bg-info-soft text-info';
    case 'approval_required':
      return 'border-[#EDDFC7] bg-warning-soft text-warning';
    default:
      return 'border-line bg-[#FBFAF7] text-[#77766F]';
  }
}

function progressCaption(stage: Stage): string {
  if (stage.status === 'completed') return 'Этап завершён';
  if (stage.status === 'review') return 'Передан на проверку';
  if (stage.status === 'approval_required') return 'Ждёт согласования';
  if (stage.status === 'planned') return 'Ещё не начат';
  if (stage.progress >= 100) return 'Идёт приёмка';
  return 'Готовность этапа';
}

export function StagesPage() {
  const stages = useAppStore((state) => state.stages);
  const photos = useAppStore((state) => state.photos);
  const [searchParams, setSearchParams] = useSearchParams();

  const stageParam = searchParams.get('stage');
  const statusParam = searchParams.get('status');
  const selectedStageId = stageParam && stages.some((stage) => stage.id === stageParam) ? stageParam : null;

  const openStage = (stageId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('stage', stageId);
    setSearchParams(next, { replace: true });
  };

  const closeStage = () => {
    if (!searchParams.has('stage')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('stage');
    setSearchParams(next, { replace: true });
  };

  const orderedStages = [...stages].sort((a, b) => a.order - b.order);
  const overall = calcOverallProgress(orderedStages);
  const { total, completed } = calcStageCounts(orderedStages);
  const currentStage = getCurrentStage(orderedStages);
  const currentMeta = currentStage ? stageStatusMeta[currentStage.status] : null;

  const counts: Record<StageStatus, number> = {
    in_progress: 0,
    review: 0,
    approval_required: 0,
    completed: 0,
    planned: 0,
  };
  for (const stage of orderedStages) counts[stage.status] += 1;

  const stageFilter: StageFilter = FILTER_ORDER.includes(statusParam as StageStatus)
    ? (statusParam as StageStatus)
    : 'all';

  const filterOptions: Array<FilterOption<StageFilter>> = [
    { value: 'all', label: 'Все этапы', count: total },
    ...FILTER_ORDER.map((status) => ({
      value: status as StageFilter,
      label: stageStatusMeta[status].label,
      count: counts[status],
    })),
  ];

  const filteredStages =
    stageFilter === 'all'
      ? orderedStages
      : orderedStages.filter((stage) => stage.status === stageFilter);

  const finishFilter = stageFilter === 'all' ? total : counts[stageFilter];

  return (
    <>
      <Header
        eyebrow="План работ"
        title="Этапы ремонта"
        subtitle={`${total} этапов от подготовки объекта до финальной приёмки. Откройте этап, чтобы увидеть прогресс, фотоотчёты и комментарии прораба.`}
      />

      {/* Сводка */}
      <section className="card mb-6 grid gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px]" aria-label="Сводка по этапам">
        <div className="flex min-w-0 flex-col justify-center">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Общая готовность</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                {completed} из {total} этапов завершено · взвешенный расчёт по всем работам
              </p>
            </div>
            <p className="font-display text-[38px] font-semibold leading-none tracking-[-0.035em] text-ink tabular-nums sm:text-[42px]">
              {overall}%
            </p>
          </div>
          <ProgressBar
            value={overall}
            tone="forest"
            size="lg"
            className="mt-4"
            label={`Общая готовность ремонта ${overall}%`}
          />
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted">
            <span>
              <span className="font-semibold text-ink tabular-nums">{counts.completed}</span>{' '}
              завершено
            </span>
            <span>
              <span className="font-semibold text-ink tabular-nums">{counts.in_progress}</span> в
              работе
            </span>
            <span>
              <span className="font-semibold text-ink tabular-nums">{counts.review}</span> на
              проверке
            </span>
            <span>
              <span className="font-semibold text-ink tabular-nums">{counts.approval_required}</span>{' '}
              ждёт согласования
            </span>
            <span>
              <span className="font-semibold text-ink tabular-nums">{counts.planned}</span>{' '}
              запланировано
            </span>
          </div>
        </div>

        {currentStage && currentMeta && (
          <div className="flex flex-col rounded-xl border border-line bg-[#FBFAF7] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Сейчас в фокусе
              </p>
              <StatusBadge label={currentMeta.label} tone={currentMeta.tone} />
            </div>
            <p className="mt-2 font-display text-[16px] font-semibold leading-snug tracking-[-0.012em] text-ink">
              {currentStage.title}
            </p>
            <p className="mt-1 text-[12px] leading-snug text-muted">
              {formatDateRange(currentStage.startDate, currentStage.endDate)} ·{' '}
              {currentStage.responsible}
            </p>
            <ProgressBar
              value={currentStage.progress}
              tone={progressToneForStage(currentStage.status)}
              size="sm"
              className="mt-3"
              label={`Готовность этапа «${currentStage.title}»`}
            />
            <div className="mt-3.5">
              <Button variant="secondary" size="sm" onClick={() => openStage(currentStage.id)}>
                Открыть этап
                <ChevronRight size={14} aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Фильтры */}
      <FilterChips
        options={filterOptions}
        value={stageFilter}
        onChange={(value) => {
          const next = new URLSearchParams(searchParams);
          if (value === 'all') next.delete('status');
          else next.set('status', value);
          setSearchParams(next, { replace: true });
        }}
        ariaLabel="Фильтр этапов по статусу"
        className="mb-5"
      />

      {/* Список этапов */}
      {filteredStages.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ListChecks}
            title="В этом статусе пока нет этапов"
            description="Выберите другой фильтр или вернитесь к полному списку работ."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('status');
                  setSearchParams(next, { replace: true });
                }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Показать все этапы
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredStages.map((stage) => {
            const meta = stageStatusMeta[stage.status];
            const tone = progressToneForStage(stage.status);
            const photoCount = photos.filter((photo) => photo.stageId === stage.id).length;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => openStage(stage.id)}
                aria-haspopup="dialog"
                aria-label={`Открыть этап «${stage.title}»`}
                className="card group block w-full p-4 text-left transition-all duration-150 hover:border-[#D2CEC3] hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/35 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:p-5"
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-display text-[13px] font-semibold tabular-nums sm:h-11 sm:w-11',
                      stageNumberClass(stage.status),
                    )}
                    aria-hidden="true"
                  >
                    {String(stage.order).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <h2 className="font-display text-[16px] font-semibold leading-snug tracking-[-0.012em] text-ink transition-colors group-hover:text-forest sm:text-[17px]">
                        {stage.title}
                      </h2>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">
                      {stage.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} aria-hidden="true" />
                        {formatDateRange(stage.startDate, stage.endDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <UserRound size={13} aria-hidden="true" />
                        {stage.responsible}
                      </span>
                      {photoCount > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                          <Camera size={13} aria-hidden="true" />
                          {photoCount} фото
                        </span>
                      )}
                    </div>

                    <div className="mt-3.5 flex items-center gap-3 sm:hidden">
                      <ProgressBar
                        value={stage.progress}
                        tone={tone}
                        size="sm"
                        className="flex-1"
                        label={`Готовность этапа «${stage.title}»`}
                      />
                      <span className="w-10 shrink-0 text-right font-display text-[13px] font-semibold tabular-nums text-ink">
                        {stage.progress}%
                      </span>
                    </div>
                  </div>

                  <div className="hidden w-[148px] shrink-0 flex-col items-end gap-2 sm:flex">
                    <span className="font-display text-[19px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
                      {stage.progress}%
                    </span>
                    <ProgressBar
                      value={stage.progress}
                      tone={tone}
                      size="sm"
                      label={`Готовность этапа «${stage.title}»`}
                    />
                    <span className="text-[11.5px] leading-none text-muted">
                      {progressCaption(stage)}
                    </span>
                  </div>

                  <ChevronRight
                    size={18}
                    className="mt-0.5 hidden shrink-0 text-[#B3B0A7] transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-ink sm:block"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {finishFilter > 0 && (
        <p className="mt-5 text-center text-[12px] text-muted">
          Показано {filteredStages.length} из {total} этапов
        </p>
      )}

      <StageDrawer stageId={selectedStageId} onClose={closeStage} />
    </>
  );
}

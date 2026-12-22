import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarClock,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  Flag,
  ListChecks,
  MapPin,
  MessageSquare,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { TaskCard } from '../../components/TaskCard';
import { Avatar } from '../../components/ui/Avatar';
import { Button, buttonClasses } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { OBJECT_INFO } from '../../data/seed';
import { useTaskActions } from '../../hooks/useTaskActions';
import { useAppStore } from '../../store/useAppStore';
import type { TaskStatus } from '../../types';
import {
  DEMO_TODAY,
  capitalize,
  cn,
  dateKeyMoscow,
  formatDateLong,
  formatEventTime,
  formatTaskDue,
  formatTime,
  formatWeekday,
  pluralize,
} from '../../utils/format';
import { taskPriorityMeta } from '../../utils/status';

export function TodayPage() {
  const tasks = useAppStore((state) => state.tasks);
  const stages = useAppStore((state) => state.stages);
  const workerNotices = useAppStore((state) => state.workerNotices);
  const handleTaskAction = useTaskActions();

  const stageMap = new Map(stages.map((stage) => [stage.id, stage]));

  const sortedTasks = [...tasks].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
  );
  const todayTasks = sortedTasks.filter((task) => dateKeyMoscow(task.dueDate) <= DEMO_TODAY);
  const upcomingTasks = sortedTasks.filter((task) => dateKeyMoscow(task.dueDate) > DEMO_TODAY);
  const activeToday = todayTasks.filter((task) => task.status !== 'done');
  const doneToday = todayTasks.filter((task) => task.status === 'done');
  const upcomingActive = upcomingTasks.filter((task) => task.status !== 'done');

  const currentTask =
    activeToday.find((task) => task.status === 'in_progress') ??
    activeToday[0] ??
    upcomingActive[0] ??
    null;

  const currentStage = currentTask ? stageMap.get(currentTask.stageId) : undefined;
  const currentIsToday = currentTask
    ? dateKeyMoscow(currentTask.dueDate) <= DEMO_TODAY
    : false;
  const currentPriority = currentTask ? taskPriorityMeta[currentTask.priority] : null;

  let subtitle: string;
  if (activeToday.length === 0) {
    subtitle =
      upcomingActive.length === 0 && doneToday.length === 0
        ? 'На сегодня задач нет.'
        : doneToday.length > 0
          ? `Все задачи на сегодня выполнены (${doneToday.length} из ${todayTasks.length}). Можно закрывать смену.`
          : 'Все задачи на сегодня выполнены. Можно закрывать смену.';
  } else if (currentTask && currentTask.status === 'in_progress' && currentIsToday) {
    subtitle = `${doneToday.length > 0 ? `Выполнено ${doneToday.length} из ${todayTasks.length} задач. ` : ''}Сейчас в работе — «${currentTask.title}», срок до ${formatTime(currentTask.dueDate)}.`;
  } else {
    subtitle = `На сегодня осталось ${activeToday.length} ${pluralize(activeToday.length, ['задача', 'задачи', 'задач'])}. Начните с «${currentTask?.title ?? 'первой задачи'}».`;
  }

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    const task = tasks.find((item) => item.id === taskId);
    if (task) handleTaskAction(task, status);
  };

  return (
    <>
      <Header
        eyebrow={`${capitalize(formatWeekday(DEMO_TODAY))}, ${formatDateLong(DEMO_TODAY)}`}
        title="Доброе утро, Александр!"
        subtitle={subtitle}
        actions={
          <>
            <Link to="/worker/tasks" className={buttonClasses({ variant: 'secondary' })}>
              <ListChecks size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Все задачи</span>
              <span className="sm:hidden">Задачи</span>
            </Link>
            <Link to="/worker/photos" className={buttonClasses()}>
              <Camera size={16} aria-hidden="true" />
              Добавить фотоотчёт
            </Link>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Основная колонка */}
        <div className="min-w-0 space-y-6">
          {/* Тёмный hero текущей задачи */}
          <section
            className="rounded-2xl bg-forest p-5 text-cream shadow-card sm:p-7"
            aria-label="Текущая задача"
          >
            {currentTask && currentPriority ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/50">
                    {currentIsToday ? 'Текущая задача' : 'Следующая задача'} ·{' '}
                    {currentIsToday
                      ? currentTask.status === 'in_progress'
                        ? 'в работе'
                        : 'не начата'
                      : 'предстоящая'}
                  </p>
                  <StatusBadge
                    label={currentPriority.label}
                    tone={currentPriority.tone}
                    icon={Flag}
                  />
                </div>

                <h2 className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.025em] text-cream sm:text-[32px]">
                  {currentTask.title}
                </h2>
                <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-cream/70">
                  {currentTask.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-cream/65">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock size={14} aria-hidden="true" />
                    {formatTaskDue(currentTask.dueDate)}
                  </span>
                  {currentStage && (
                    <span className="inline-flex items-center gap-1.5">
                      <ListChecks size={14} aria-hidden="true" />
                      Этап {String(currentStage.order).padStart(2, '0')} · {currentStage.title}
                    </span>
                  )}
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  {currentTask.status === 'todo' ? (
                    <Button
                      variant="secondary"
                      className="shadow-sm"
                      onClick={() => handleTaskAction(currentTask, 'in_progress')}
                    >
                      <Play size={15} aria-hidden="true" />
                      Начать задачу
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      className="shadow-sm"
                      onClick={() => handleTaskAction(currentTask, 'done')}
                    >
                      <Check size={16} aria-hidden="true" />
                      Завершить задачу
                    </Button>
                  )}
                  <Link
                    to="/worker/tasks"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] px-2 text-[13px] font-medium text-cream/75 transition-colors hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
                  >
                    Все задачи
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>

                {currentTask.id === 'task-plaster' && currentTask.status !== 'done' && (
                  <p className="mt-5 border-t border-white/10 pt-4 text-[12px] leading-relaxed text-cream/55">
                    После завершения этой задачи этап «Штукатурка стен» перейдёт на проверку и
                    обновится в кабинете клиента.
                  </p>
                )}
              </>
            ) : (
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cream">
                  <CheckCircle2 size={22} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/50">
                    Смена закрыта
                  </p>
                  <h2 className="mt-2 font-display text-[24px] font-semibold leading-tight tracking-[-0.025em] text-cream sm:text-[30px]">
                    Все задачи выполнены
                  </h2>
                  <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-cream/65">
                    Активных задач не осталось. Завтра в 09:00 — подготовка основания пола, возьмите
                    лазерный уровень и правило 2,5 метра.
                  </p>
                  <Link
                    to="/worker/tasks"
                    className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] bg-white px-4 text-[13.5px] font-medium text-ink shadow-sm transition-colors hover:bg-[#FBFAF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
                  >
                    Перейти к задачам
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* Задачи на сегодня */}
          <section aria-label="Задачи на сегодня">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
                  Задачи на сегодня
                </h2>
                <p className="mt-1 text-[12.5px] text-muted">
                  {doneToday.length} из {todayTasks.length}{' '}
                  {pluralize(todayTasks.length, ['задачи', 'задач', 'задач'])} выполнено
                  {activeToday.length > 0 ? ` · ${activeToday.length} осталось` : ''}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-line bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#5F5F59] tabular-nums shadow-card">
                {doneToday.length} / {todayTasks.length}
              </span>
            </div>

            {activeToday.length === 0 ? (
              <div className="card">
                <EmptyState
                  compact
                  icon={CheckCircle2}
                  title="На сегодня всё выполнено"
                  description="Активных задач на сегодня не осталось. Фотоотчёт можно загрузить в разделе «Фотоотчёты»."
                  action={
                    <Link
                      to="/worker/photos"
                      className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                    >
                      <Camera size={14} aria-hidden="true" />
                      Добавить фотоотчёт
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="space-y-3">
                {activeToday.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    variant="compact"
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Выполнено сегодня */}
          {doneToday.length > 0 && (
            <section aria-label="Выполнено сегодня">
              <div className="mb-3">
                <h2 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
                  Выполнено сегодня
                </h2>
                <p className="mt-1 text-[12.5px] text-muted">
                  Закрытые задачи уже видны прорабу и клиенту в истории объекта.
                </p>
              </div>
              <div className="space-y-3">
                {doneToday.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    variant="compact"
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Предстоящие задачи */}
          {upcomingActive.length > 0 && (
            <section aria-label="Предстоящие задачи">
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
                    Предстоящие задачи
                  </h2>
                  <p className="mt-1 text-[12.5px] text-muted">
                    Завтра и в ближайшие дни — можно подготовиться заранее.
                  </p>
                </div>
                <Link
                  to="/worker/tasks"
                  className="focus-ring inline-flex shrink-0 items-center gap-1 rounded text-[12.5px] font-medium text-forest transition-colors hover:text-forest-hover"
                >
                  Все задачи
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
              <div className="space-y-3">
                {upcomingActive.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    variant="compact"
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Боковая колонка */}
        <aside className="min-w-0 space-y-5">
          <section className="card p-5" aria-label="Уведомления прораба">
            <SectionHeading
              title="Уведомления прораба"
              subtitle="Сообщения от Михаила Петрова"
              action={
                <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full border border-line bg-[#FBFAF7] px-2 text-[11.5px] font-medium text-[#5F5F59] tabular-nums">
                  {workerNotices.length}
                </span>
              }
            />

            <ul className="mt-4 space-y-3">
              {workerNotices.map((notice) => (
                <li
                  key={notice.id}
                  className={cn(
                    'rounded-xl border p-3.5',
                    notice.important
                      ? 'border-[#EDDFC7] bg-warning-soft/60'
                      : 'border-line bg-[#FBFAF7]',
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar name={notice.from} tone="blue" size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-ink">{notice.from}</p>
                      <p className="text-[11px] text-muted">
                        {notice.role} · {formatEventTime(notice.createdAt)}
                      </p>
                    </div>
                    {notice.important && <StatusBadge label="Важно" tone="warning" />}
                  </div>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#4E4F4A]">{notice.text}</p>
                </li>
              ))}
            </ul>

            <Link
              to="/worker/messages"
              className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-4 w-full' })}
            >
              <MessageSquare size={14} aria-hidden="true" />
              Ответить в чате
            </Link>
          </section>

          <section className="card p-5" aria-label="Объект">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="eyebrow">Объект</p>
                <h2 className="mt-1.5 font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                  {OBJECT_INFO.name}, кв. 124
                </h2>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#FBFAF7] text-[#66665F]">
                <Building2 size={17} aria-hidden="true" />
              </span>
            </div>

            <ul className="mt-4 space-y-3 text-[12.5px] leading-relaxed text-[#4E4F4A]">
              <li className="flex gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-[#8B8A83]" aria-hidden="true" />
                <span>{OBJECT_INFO.address}</span>
              </li>
              <li className="flex gap-2.5">
                <Clock3 size={15} className="mt-0.5 shrink-0 text-[#8B8A83]" aria-hidden="true" />
                <span>Смена: {OBJECT_INFO.workHours}</span>
              </li>
              <li className="flex gap-2.5">
                <ShieldCheck
                  size={15}
                  className="mt-0.5 shrink-0 text-[#8B8A83]"
                  aria-hidden="true"
                />
                <span>{OBJECT_INFO.passNote}</span>
              </li>
            </ul>

            <Link
              to="/worker/site"
              className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-4 w-full' })}
            >
              Информация об объекте
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}

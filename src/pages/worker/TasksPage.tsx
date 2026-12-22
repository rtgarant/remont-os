import { Camera, ListTodo, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { TaskCard } from '../../components/TaskCard';
import { Button, buttonClasses } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { FilterChips, type FilterOption } from '../../components/ui/FilterChips';
import { useTaskActions } from '../../hooks/useTaskActions';
import { useAppStore } from '../../store/useAppStore';
import type { Task, TaskStatus } from '../../types';
import { DEMO_TODAY, dateKeyMoscow, formatDayHeading, pluralize } from '../../utils/format';

type TaskFilter = 'all' | 'active' | 'done';

const FILTER_OPTIONS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'Все задачи' },
  { value: 'active', label: 'Активные' },
  { value: 'done', label: 'Выполненные' },
];

export function TasksPage() {
  const tasks = useAppStore((state) => state.tasks);
  const stages = useAppStore((state) => state.stages);
  const handleTaskAction = useTaskActions();

  const [filter, setFilter] = useState<TaskFilter>('all');

  const stageMap = new Map(stages.map((stage) => [stage.id, stage]));

  const sortedTasks = [...tasks].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
  );

  const counts = {
    all: sortedTasks.length,
    active: sortedTasks.filter((task) => task.status !== 'done').length,
    done: sortedTasks.filter((task) => task.status === 'done').length,
  };

  const options: Array<FilterOption<TaskFilter>> = FILTER_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
    count: counts[option.value],
  }));

  const filteredTasks = sortedTasks.filter((task) => {
    if (filter === 'active') return task.status !== 'done';
    if (filter === 'done') return task.status === 'done';
    return true;
  });

  const todayTasks = filteredTasks.filter((task) => dateKeyMoscow(task.dueDate) <= DEMO_TODAY);
  const upcomingTasks = filteredTasks.filter((task) => dateKeyMoscow(task.dueDate) > DEMO_TODAY);

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    const task = tasks.find((item) => item.id === taskId);
    if (task) handleTaskAction(task, status);
  };

  const emptyCopy: Record<TaskFilter, { title: string; description: string }> = {
    all: {
      title: 'Задач пока нет',
      description: 'Как только прораб добавит задачи по объекту, они появятся в этом списке.',
    },
    active: {
      title: 'Активных задач нет',
      description: 'Все задачи выполнены. Можно проверить выполненные или загрузить фотоотчёт.',
    },
    done: {
      title: 'Выполненных задач пока нет',
      description: 'Отметьте задачу выполненной — она появится здесь и в истории событий клиента.',
    },
  };

  const renderGroup = (title: string, subtitle: string, items: Task[]) => {
    if (items.length === 0) return null;
    return (
      <section aria-label={title}>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
              {title}
            </h2>
            <p className="mt-1 text-[12.5px] text-muted">{subtitle}</p>
          </div>
          <span className="shrink-0 rounded-full border border-line bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#5F5F59] tabular-nums shadow-card">
            {items.length} {pluralize(items.length, ['задача', 'задачи', 'задач'])}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {items.map((task) => {
            const stage = stageMap.get(task.stageId);
            return (
              <TaskCard
                key={task.id}
                task={task}
                variant="full"
                stageLabel={
                  stage ? `Этап ${String(stage.order).padStart(2, '0')} · ${stage.title}` : undefined
                }
                onStatusChange={handleStatusChange}
              />
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <>
      <Header
        eyebrow="Рабочий кабинет"
        title="Задачи"
        subtitle="Все задачи по объекту. Отмечайте статус — прораб и клиент сразу видят изменения в истории событий."
        actions={
          <Link to="/worker/photos" className={buttonClasses({ variant: 'secondary' })}>
            <Camera size={16} aria-hidden="true" />
            Добавить фотоотчёт
          </Link>
        }
      />

      <FilterChips
        options={options}
        value={filter}
        onChange={setFilter}
        ariaLabel="Фильтр задач по статусу"
        className="mb-6"
      />

      {filteredTasks.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ListTodo}
            title={emptyCopy[filter].title}
            description={emptyCopy[filter].description}
            action={
              filter !== 'all' ? (
                <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Показать все задачи
                </Button>
              ) : (
                <Link to="/worker" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                  Вернуться на главную
                </Link>
              )
            }
          />
        </div>
      ) : (
        <div className="space-y-8">
          {renderGroup(
            'Сегодня',
            `Запланированы на ${formatDayHeading(DEMO_TODAY)}. Незакрытые задачи остаются в работе до выполнения.`,
            todayTasks,
          )}
          {renderGroup(
            'Предстоящие',
            'Завтра и в ближайшие дни — по графику работ на объекте.',
            upcomingTasks,
          )}
        </div>
      )}
    </>
  );
}

import { CalendarClock, Check, Flag, Play } from 'lucide-react';
import type { Task, TaskPriority, TaskStatus } from '../types';
import { cn, formatTaskDue, formatTaskDueCompact } from '../utils/format';
import { taskPriorityMeta, taskStatusMeta } from '../utils/status';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

interface TaskCardProps {
  task: Task;
  stageLabel?: string;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  variant?: 'full' | 'compact';
  className?: string;
}

const STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: 'todo', label: 'Не начато' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done', label: 'Выполнено' },
];

const PRIORITY_TEXT: Record<TaskPriority, string> = {
  high: 'text-danger',
  medium: 'text-warning',
  low: 'text-muted',
};

export function TaskCard({
  task,
  stageLabel,
  onStatusChange,
  variant = 'full',
  className,
}: TaskCardProps) {
  const priority = taskPriorityMeta[task.priority];
  const compactStatus = taskStatusMeta[task.status];

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'rounded-xl border border-line bg-white p-3.5 transition-colors duration-150 hover:border-[#D5D1C7]',
          className,
        )}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                {task.title}
              </h3>
              <StatusBadge label={compactStatus.label} tone={compactStatus.tone} />
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{task.description}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock size={13} aria-hidden="true" />
                {formatTaskDueCompact(task.dueDate)}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 font-medium',
                  PRIORITY_TEXT[task.priority],
                )}
              >
                <Flag size={12} aria-hidden="true" />
                {priority.label}
              </span>
            </div>
          </div>
          {task.status !== 'done' && (
            <div className="shrink-0">
              {task.status === 'todo' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => onStatusChange(task.id, 'in_progress')}
                >
                  <Play size={13} aria-hidden="true" />
                  Начать
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => onStatusChange(task.id, 'done')}
                >
                  <Check size={14} aria-hidden="true" />
                  Завершить
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-white p-4 transition-colors duration-150 hover:border-[#D5D1C7] sm:p-[18px]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[16px] font-semibold leading-snug tracking-[-0.012em] text-ink">
            {task.title}
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{task.description}</p>
        </div>
        <StatusBadge
          label={priority.label}
          tone={priority.tone}
          icon={Flag}
          className="shrink-0"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock size={13.5} aria-hidden="true" />
          {formatTaskDue(task.dueDate)}
        </span>
        {stageLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-[#BCB9B0]" aria-hidden="true" />
            {stageLabel}
          </span>
        )}
      </div>

      <div
        className="mt-4 grid grid-cols-3 gap-1 rounded-[10px] bg-[#F3F1EC] p-1"
        role="group"
        aria-label={`Статус задачи «${task.title}»`}
      >
        {STATUS_OPTIONS.map((option) => {
          const active = task.status === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onStatusChange(task.id, option.value)}
              className={cn(
                'focus-ring h-8 rounded-lg text-[12px] font-medium transition-colors duration-150',
                active
                  ? option.value === 'done'
                    ? 'bg-forest text-cream shadow-sm'
                    : 'bg-white text-ink shadow-sm'
                  : 'text-[#77766F] hover:text-ink',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

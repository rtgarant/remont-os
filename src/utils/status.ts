import type {
  ApprovalStatus,
  PaymentStatus,
  StageStatus,
  TaskPriority,
  TaskStatus,
} from '../types';

export type BadgeTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'accent'
  | 'dark';

export type ProgressTone =
  | 'forest'
  | 'cream'
  | 'success'
  | 'info'
  | 'warning'
  | 'neutral';

export const stageStatusMeta: Record<StageStatus, { label: string; tone: BadgeTone }> = {
  planned: { label: 'Запланировано', tone: 'neutral' },
  in_progress: { label: 'В работе', tone: 'accent' },
  review: { label: 'На проверке', tone: 'info' },
  completed: { label: 'Завершено', tone: 'success' },
  approval_required: { label: 'Требует согласования', tone: 'warning' },
};

export const taskStatusMeta: Record<TaskStatus, { label: string; tone: BadgeTone }> = {
  todo: { label: 'Не начато', tone: 'neutral' },
  in_progress: { label: 'В работе', tone: 'accent' },
  done: { label: 'Выполнено', tone: 'success' },
};

export const approvalStatusMeta: Record<ApprovalStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'На согласовании', tone: 'warning' },
  approved: { label: 'Согласовано', tone: 'success' },
  rejected: { label: 'Отклонено', tone: 'danger' },
};

export const paymentStatusMeta: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  paid: { label: 'Оплачено', tone: 'success' },
  pending: { label: 'Ожидает оплаты', tone: 'warning' },
  planned: { label: 'Запланирован', tone: 'neutral' },
};

export const taskPriorityMeta: Record<TaskPriority, { label: string; tone: BadgeTone }> = {
  high: { label: 'Высокий приоритет', tone: 'danger' },
  medium: { label: 'Средний приоритет', tone: 'warning' },
  low: { label: 'Низкий приоритет', tone: 'neutral' },
};

export function progressToneForStage(status: StageStatus): ProgressTone {
  switch (status) {
    case 'completed':
      return 'success';
    case 'review':
      return 'info';
    case 'approval_required':
      return 'warning';
    case 'in_progress':
      return 'forest';
    default:
      return 'neutral';
  }
}

import type { Stage } from '../types';

/**
 * Общий прогресс ремонта = сумма (вес этапа × готовность этапа).
 * Веса этапов подобраны под стоимость и трудоёмкость работ и в сумме дают 100.
 */
export function calcOverallProgress(stages: Stage[]): number {
  const total = stages.reduce(
    (sum, stage) => sum + (stage.weight * Math.max(0, Math.min(100, stage.progress))) / 100,
    0,
  );
  return Math.round(total);
}

export function calcStageCounts(stages: Stage[]): {
  total: number;
  completed: number;
  remaining: number;
} {
  const total = stages.length;
  const completed = stages.filter((stage) => stage.status === 'completed').length;
  return { total, completed, remaining: total - completed };
}

/** Этап, который сейчас в фокусе: в работе → на проверке → ждёт согласования → следующий в плане. */
export function getCurrentStage(stages: Stage[]): Stage | undefined {
  return (
    stages.find((stage) => stage.status === 'in_progress') ??
    stages.find((stage) => stage.status === 'review') ??
    stages.find((stage) => stage.status === 'approval_required') ??
    stages.find((stage) => stage.status === 'planned') ??
    stages[stages.length - 1]
  );
}

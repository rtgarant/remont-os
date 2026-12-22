import { useAppStore } from '../store/useAppStore';
import { useToastStore } from '../store/useToastStore';
import type { Task, TaskStatus } from '../types';

/** Меняет статус задачи и показывает аккуратное уведомление о результате. */
export function useTaskActions(): (task: Task, status: TaskStatus) => void {
  const setTaskStatus = useAppStore((state) => state.setTaskStatus);
  const pushToast = useToastStore((state) => state.pushToast);

  return (task, status) => {
    if (task.status === status) return;
    setTaskStatus(task.id, status);

    if (status === 'done') {
      if (task.id === 'task-plaster') {
        pushToast({
          variant: 'success',
          title: 'Штукатурка стен выполнена',
          description:
            'Этап передан на проверку. Клиент уже видит новый статус и запись в истории.',
        });
      } else if (task.id === 'task-photo-report') {
        pushToast({
          variant: 'success',
          title: 'Фотоотчёт отмечен выполненным',
          description: 'Не забудьте загрузить фотографии во вкладке «Фотоотчёты».',
        });
      } else {
        pushToast({
          variant: 'success',
          title: 'Задача выполнена',
          description: `«${task.title}» — статус обновлён.`,
        });
      }
      return;
    }

    if (status === 'in_progress') {
      pushToast({
        variant: 'info',
        title: 'Задача в работе',
        description:
          task.id === 'task-plaster'
            ? 'Этап «Штукатурка стен» возвращён в работу.'
            : `«${task.title}» — приступайте, статус обновлён.`,
      });
      return;
    }

    pushToast({
      variant: 'info',
      title: 'Статус изменён',
      description: `«${task.title}» возвращена в список задач.`,
    });
  };
}

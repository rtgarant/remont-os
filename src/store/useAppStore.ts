import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CLIENT, WORKER, createSeedData, type DemoData } from '../data/seed';
import type {
  Approval,
  EventItem,
  Photo,
  Role,
  StageStatus,
  TaskStatus,
} from '../types';
import { formatMoney } from '../utils/format';
import type { PreparedImage } from '../utils/image';

interface PhotoReportInput {
  stageId: string;
  comment: string;
  images: PreparedImage[];
}

interface AppState extends DemoData {
  role: Role;
  setRole: (role: Role) => void;
  setTaskStatus: (taskId: string, status: TaskStatus) => void;
  addPhotoReport: (input: PhotoReportInput) => void;
  decideApproval: (approvalId: string, decision: 'approved' | 'rejected', comment: string) => void;
  sendMessage: (sender: 'client' | 'worker', text: string) => void;
  markThreadRead: (role: Role) => void;
  resetDemo: () => void;
}

function makeId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
}

const safeStorage = {
  getItem: (name: string): string | null => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      localStorage.setItem(name, value);
    } catch (error) {
      console.warn('REMONT OS: не удалось сохранить демо-данные в LocalStorage.', error);
    }
  },
  removeItem: (name: string): void => {
    try {
      localStorage.removeItem(name);
    } catch {
      // Хранилище недоступно — демо продолжит работать в памяти.
    }
  },
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...createSeedData(),
      role: 'client',

      setRole: (role) => set({ role }),

      setTaskStatus: (taskId, status) =>
        set((state) => {
          const task = state.tasks.find((item) => item.id === taskId);
          if (!task || task.status === status) return state;

          const previousStatus = task.status;
          const now = new Date().toISOString();
          const stage = state.stages.find((item) => item.id === task.stageId);
          const stageSuffix = stage ? ` · ${stage.title}` : '';

          const titleByStatus: Record<TaskStatus, string> = {
            todo: `Задача «${task.title}» возвращена в список`,
            in_progress: `Задача «${task.title}» взята в работу`,
            done: `Задача «${task.title}» выполнена`,
          };

          const newEvents: EventItem[] = [
            {
              id: makeId('event'),
              timestamp: now,
              type: 'task',
              title: titleByStatus[status],
              description: `${WORKER.name}${stageSuffix}`,
              actor: WORKER.name,
            },
          ];

          let stages = state.stages;

          // Главная задача этапа «Штукатурка стен» синхронизирует этап с кабинетом клиента.
          if (task.id === 'task-plaster') {
            const isDone = status === 'done';
            const nextStageStatus: StageStatus = isDone ? 'review' : 'in_progress';
            const nextProgress = isDone ? 100 : 80;
            stages = state.stages.map((item) =>
              item.id === 'stage-5'
                ? { ...item, status: nextStageStatus, progress: nextProgress }
                : item,
            );

            if (isDone && stage?.status !== 'review') {
              newEvents.push({
                id: makeId('event'),
                timestamp: now,
                type: 'stage',
                title: 'Этап «Штукатурка стен» передан на проверку',
                description: 'Готовность 100% · Прораб проверит качество и закроет этап',
                actor: WORKER.name,
              });
            } else if (!isDone && previousStatus === 'done') {
              newEvents.push({
                id: makeId('event'),
                timestamp: now,
                type: 'stage',
                title: 'Этап «Штукатурка стен» возвращён в работу',
                description: 'Готовность 80% · Требуется финишная проверка',
                actor: WORKER.name,
              });
            }
          }

          return {
            tasks: state.tasks.map((item) => (item.id === taskId ? { ...item, status } : item)),
            stages,
            events: [...newEvents, ...state.events],
          };
        }),

      addPhotoReport: ({ stageId, comment, images }) =>
        set((state) => {
          const stage = state.stages.find((item) => item.id === stageId);
          const cleanComment = comment.trim();
          if (!stage || images.length === 0 || !cleanComment) return state;

          const now = new Date().toISOString();
          const newPhotos: Photo[] = images.map((image) => ({
            id: makeId('photo'),
            url: image.dataUrl,
            stageId,
            takenAt: now,
            createdAt: now,
            comment: cleanComment,
            author: WORKER.name,
            authorRole: 'worker',
            fileName: image.fileName,
          }));

          const shortComment =
            cleanComment.length > 86 ? `${cleanComment.slice(0, 86).trimEnd()}…` : cleanComment;

          const newEvents: EventItem[] = [
            {
              id: makeId('event'),
              timestamp: now,
              type: 'photo',
              title: `Загружен фотоотчёт: ${stage.title}`,
              description: `${WORKER.name} добавил ${images.length} фото · ${shortComment}`,
              actor: WORKER.name,
            },
          ];

          // Загрузка фотоотчёта автоматически закрывает задачу «Сделать фотоотчёт».
          let tasks = state.tasks;
          const photoTask = state.tasks.find((item) => item.id === 'task-photo-report');
          if (photoTask && photoTask.status !== 'done') {
            tasks = state.tasks.map((item) =>
              item.id === photoTask.id ? { ...item, status: 'done' as const } : item,
            );
            newEvents.push({
              id: makeId('event'),
              timestamp: now,
              type: 'task',
              title: 'Задача «Сделать фотоотчёт» выполнена',
              description: `${WORKER.name} · ${stage.title}`,
              actor: WORKER.name,
            });
          }

          return {
            photos: [...newPhotos, ...state.photos],
            tasks,
            events: [...newEvents, ...state.events],
          };
        }),

      decideApproval: (approvalId, decision, comment) =>
        set((state) => {
          const approval = state.approvals.find((item) => item.id === approvalId);
          if (!approval || approval.status !== 'pending') return state;

          const now = new Date().toISOString();
          const cleanComment = comment.trim();
          const approved = decision === 'approved';

          const approvals: Approval[] = state.approvals.map((item) =>
            item.id === approvalId
              ? {
                  ...item,
                  status: decision,
                  decidedAt: now,
                  clientComment: cleanComment || item.clientComment,
                }
              : item,
          );

          let stages = state.stages;
          if (approval.kind === 'extra' && approval.stageId) {
            stages = state.stages.map((stage) =>
              stage.id === approval.stageId && stage.status === 'approval_required'
                ? { ...stage, status: 'planned' }
                : stage,
            );
          }

          const amountPart =
            approval.amount !== null
              ? `${formatMoney(approval.amount)} · `
              : 'Входит в смету · ';

          const title =
            approval.kind === 'extra'
              ? approved
                ? `Согласована работа «${approval.title}»`
                : `Отклонена работа «${approval.title}»`
              : approved
                ? `Согласовано: ${approval.title}`
                : `Отклонено: ${approval.title}`;

          const description =
            amountPart +
            (cleanComment ||
              (approved ? 'Решение подтверждено клиентом' : 'Комментарий не указан'));

          return {
            approvals,
            stages,
            events: [
              {
                id: makeId('event'),
                timestamp: now,
                type: 'approval',
                title,
                description,
                actor: CLIENT.name,
              },
              ...state.events,
            ],
          };
        }),

      sendMessage: (sender, text) =>
        set((state) => {
          const cleanText = text.trim();
          if (!cleanText) return state;
          return {
            messages: [
              ...state.messages,
              {
                id: makeId('message'),
                sender,
                senderName: sender === 'client' ? CLIENT.name : WORKER.name,
                text: cleanText,
                createdAt: new Date().toISOString(),
                readBy: [sender],
              },
            ],
          };
        }),

      markThreadRead: (role) =>
        set((state) => {
          let changed = false;
          const messages = state.messages.map((message) => {
            if (message.readBy.includes(role)) return message;
            changed = true;
            return { ...message, readBy: [...message.readBy, role] };
          });
          return changed ? { messages } : state;
        }),

      resetDemo: () =>
        set((state) => ({
          ...createSeedData(),
          role: state.role,
        })),
    }),
    {
      name: 'remont-os-demo-v1',
      // v2: пути к фото из public/ теперь учитывают base сборки (/remont-os/ на GitHub Pages).
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        role: state.role,
        stages: state.stages,
        tasks: state.tasks,
        photos: state.photos,
        approvals: state.approvals,
        payments: state.payments,
        messages: state.messages,
        events: state.events,
        documents: state.documents,
        workerNotices: state.workerNotices,
      }),
    },
  ),
);

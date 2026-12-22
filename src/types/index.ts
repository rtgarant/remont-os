export type Role = 'client' | 'worker';

export type StageStatus =
  | 'planned'
  | 'in_progress'
  | 'review'
  | 'completed'
  | 'approval_required';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type ApprovalKind = 'extra' | 'selection';
export type PaymentStatus = 'paid' | 'pending' | 'planned';
export type SenderRole = 'client' | 'worker' | 'foreman';

export type EventType =
  | 'photo'
  | 'stage'
  | 'approval'
  | 'payment'
  | 'message'
  | 'task'
  | 'system';

export type DocumentType =
  | 'contract'
  | 'estimate'
  | 'act'
  | 'warranty'
  | 'materials';

export interface StageComment {
  id: string;
  author: string;
  role: string;
  text: string;
  createdAt: string;
}

export interface Stage {
  id: string;
  order: number;
  title: string;
  description: string;
  status: StageStatus;
  startDate: string;
  endDate: string;
  responsible: string;
  responsibleRole: string;
  progress: number;
  /** Доля этапа в общем прогрессе ремонта (все веса в сумме дают 100). */
  weight: number;
  comments: StageComment[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  stageId: string;
}

export interface Photo {
  id: string;
  url: string;
  stageId: string;
  /** Уточнение вида работ внутри этапа, например «Подготовка поверхностей». */
  workTitle?: string;
  takenAt: string;
  createdAt: string;
  comment: string;
  author: string;
  authorRole: 'worker' | 'foreman' | 'client';
  fileName?: string;
}

export interface Approval {
  id: string;
  kind: ApprovalKind;
  title: string;
  description: string;
  reason: string;
  /** null — решение не связано с доплатой (например, выбор материала). */
  amount: number | null;
  stageId: string | null;
  status: ApprovalStatus;
  createdAt: string;
  decidedAt?: string;
  clientComment?: string;
  initiator: string;
  attachments: string[];
}

export interface Payment {
  id: string;
  date: string;
  purpose: string;
  note: string;
  amount: number;
  status: PaymentStatus;
}

export interface Message {
  id: string;
  sender: SenderRole;
  senderName: string;
  text: string;
  createdAt: string;
  /** Роли, которые уже прочитали сообщение (прораб читает все сообщения). */
  readBy: Role[];
}

export interface EventItem {
  id: string;
  timestamp: string;
  type: EventType;
  title: string;
  description?: string;
  actor?: string;
}

export interface DocTable {
  headers: string[];
  rows: string[][];
}

export interface DocSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  table?: DocTable;
  note?: string;
}

export interface DocumentItem {
  id: string;
  type: DocumentType;
  title: string;
  number: string;
  date: string;
  pages: number;
  size: string;
  description: string;
  sections: DocSection[];
  signatures: string[];
}

export interface WorkerNotice {
  id: string;
  from: string;
  role: string;
  text: string;
  createdAt: string;
  important?: boolean;
}

export interface Master {
  id: string;
  name: string;
  role: string;
  phone: string;
  status: 'На объекте' | 'По графику' | 'С 9 января';
  tone: 'forest' | 'amber' | 'blue' | 'stone';
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'error';
}

export type ToastInput = Omit<ToastItem, 'id'>;

import {
  Check,
  CheckCircle2,
  Maximize2,
  Palette,
  Paperclip,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { Approval, Photo, Stage } from '../types';
import { cn, formatDateLong, formatDateTime, formatMoney } from '../utils/format';
import { approvalStatusMeta } from '../utils/status';
import { PhotoViewer } from './PhotoViewer';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

interface ApprovalCardProps {
  approval: Approval;
  stage?: Stage;
  onDecide?: (approval: Approval, decision: 'approved' | 'rejected') => void;
}

export function ApprovalCard({ approval, stage, onDecide }: ApprovalCardProps) {
  const [activeAttachmentId, setActiveAttachmentId] = useState<string | null>(null);

  const statusMeta = approvalStatusMeta[approval.status];
  const pending = approval.status === 'pending';
  const approved = approval.status === 'approved';
  const KindIcon = approval.kind === 'extra' ? Wrench : Palette;
  const kindLabel = approval.kind === 'extra' ? 'Дополнительная работа' : 'Выбор материала';

  // Вложения согласования показываем в том же полноэкранном просмотрщике, что и фотоотчёты.
  const attachmentPhotos: Photo[] = approval.attachments.map((url, index) => ({
    id: `${approval.id}-attachment-${index}`,
    url,
    stageId: approval.stageId ?? `${approval.id}-attachments`,
    workTitle: approval.title,
    takenAt: approval.createdAt,
    createdAt: approval.createdAt,
    comment: 'Материалы к согласованию',
    author: approval.initiator,
    authorRole: 'foreman',
  }));

  return (
    <>
      <article className={cn('card relative p-5 sm:p-6', pending && 'border-[#E6D5B8]')}>
        {pending && (
          <span
            className="absolute inset-y-6 left-0 w-[3px] rounded-r-full bg-warning"
            aria-hidden="true"
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted">
            <KindIcon size={14} className="text-[#8B8A83]" aria-hidden="true" />
            {kindLabel}
          </span>
          <StatusBadge label={statusMeta.label} tone={statusMeta.tone} size="md" />
        </div>

        <h3 className="mt-3 font-display text-[19px] font-semibold leading-snug tracking-[-0.018em] text-ink sm:text-[21px]">
          {approval.title}
        </h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#55564F]">{approval.description}</p>

        <div className="mt-4 rounded-xl border border-line/80 bg-[#FBFAF7] p-3.5 sm:p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-muted">
            Почему это важно
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#4E4F4A]">{approval.reason}</p>
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-[11.5px] text-muted">
              {approval.kind === 'extra' ? 'Доплата к смете' : 'Стоимость'}
            </dt>
            <dd
              className={cn(
                'mt-1 font-display text-[20px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink',
                approval.status === 'rejected' &&
                  'text-muted line-through decoration-[#B9B6AD] decoration-[1.5px]',
              )}
            >
              {approval.amount !== null ? formatMoney(approval.amount) : 'Без доплаты'}
            </dd>
            <p className="mt-1.5 text-[11.5px] text-muted">
              {approval.amount !== null
                ? approval.kind === 'extra'
                  ? 'сверх основной сметы'
                  : 'входит в смету'
                : 'входит в смету'}
            </p>
          </div>
          <div>
            <dt className="text-[11.5px] text-muted">Этап</dt>
            <dd className="mt-1 text-[13px] font-medium leading-snug text-ink">
              {stage ? stage.title : 'Объект в целом'}
            </dd>
            <p className="mt-1 text-[11.5px] text-muted">
              {stage ? `Этап ${String(stage.order).padStart(2, '0')} из 13` : 'ЖК «Архитектор», кв. 124'}
            </p>
          </div>
          <div>
            <dt className="text-[11.5px] text-muted">Инициатор</dt>
            <dd className="mt-1 text-[13px] font-medium leading-snug text-ink">
              {approval.initiator}
            </dd>
            <p className="mt-1 text-[11.5px] text-muted">
              Прораб объекта · {formatDateLong(approval.createdAt)}
            </p>
          </div>
        </dl>

        {attachmentPhotos.length > 0 && (
          <div className="mt-5">
            <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
              <Paperclip size={13} aria-hidden="true" />
              Материалы к согласованию · {attachmentPhotos.length} фото
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {attachmentPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActiveAttachmentId(photo.id)}
                  aria-label={`Открыть материал к согласованию: ${approval.title}`}
                  className="focus-ring group relative h-20 w-28 overflow-hidden rounded-lg border border-line bg-[#E8E5DD] sm:h-24 sm:w-32"
                >
                  <img
                    src={photo.url}
                    alt={approval.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-white text-ink opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 size={12} aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {!pending && approval.decidedAt && (
          <div
            className={cn(
              'mt-5 flex items-start gap-3 rounded-xl border p-4',
              approved
                ? 'border-[#D5E4DA] bg-success-soft/60'
                : 'border-[#EFD7D3] bg-danger-soft/60',
            )}
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white',
                approved ? 'text-success' : 'text-danger',
              )}
            >
              {approved ? (
                <CheckCircle2 size={17} aria-hidden="true" />
              ) : (
                <XCircle size={17} aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  'text-[13px] font-medium leading-snug',
                  approved ? 'text-[#2F5A41]' : 'text-[#8B3C33]',
                )}
              >
                {approved ? 'Согласовано' : 'Отклонено'} · {formatDateTime(approval.decidedAt)}
              </p>
              {approval.clientComment && (
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#4E4F4A]">
                  «{approval.clientComment}»
                </p>
              )}
              <p className="mt-1.5 text-[11.5px] text-muted">Комментарий клиента</p>
            </div>
          </div>
        )}

        {pending && onDecide && (
          <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="hidden text-[12px] text-muted sm:block">
              На следующем шаге можно оставить комментарий для прораба
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                variant="danger-outline"
                onClick={() => onDecide(approval, 'rejected')}
                className="sm:min-w-[132px]"
              >
                <X size={15} aria-hidden="true" />
                Отклонить
              </Button>
              <Button
                onClick={() => onDecide(approval, 'approved')}
                className="sm:min-w-[184px]"
              >
                <Check size={16} aria-hidden="true" />
                {approval.kind === 'extra' ? 'Согласовать работу' : 'Подтвердить выбор'}
              </Button>
            </div>
          </div>
        )}
      </article>

      {activeAttachmentId &&
        createPortal(
          <PhotoViewer
            photos={attachmentPhotos}
            initialPhotoId={activeAttachmentId}
            onClose={() => setActiveAttachmentId(null)}
          />,
          document.body,
        )}
    </>
  );
}

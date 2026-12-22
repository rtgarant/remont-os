import { CheckCircle2, ClipboardCheck, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ApprovalCard } from '../../components/ApprovalCard';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { FilterChips, type FilterOption } from '../../components/ui/FilterChips';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAppStore } from '../../store/useAppStore';
import { useToastStore } from '../../store/useToastStore';
import type { Approval, ApprovalStatus } from '../../types';
import { formatMoney, pluralize } from '../../utils/format';
import { approvalStatusMeta } from '../../utils/status';

type ApprovalFilter = 'all' | ApprovalStatus;

const FILTER_ORDER: ApprovalStatus[] = ['pending', 'approved', 'rejected'];
const DECISION_DELAY_MS = 600;

interface DecisionDialog {
  approval: Approval;
  decision: 'approved' | 'rejected';
}

export function ApprovalsPage() {
  const approvals = useAppStore((state) => state.approvals);
  const stages = useAppStore((state) => state.stages);
  const decideApproval = useAppStore((state) => state.decideApproval);
  const pushToast = useToastStore((state) => state.pushToast);

  const [filter, setFilter] = useState<ApprovalFilter>('all');
  const [dialog, setDialog] = useState<DecisionDialog | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const statusCounts: Record<ApprovalStatus, number> = { pending: 0, approved: 0, rejected: 0 };
  for (const approval of approvals) statusCounts[approval.status] += 1;

  const stageMap = new Map(stages.map((stage) => [stage.id, stage]));

  const ordered = [...approvals].sort((a, b) => {
    const priority = (status: ApprovalStatus) => (status === 'pending' ? 0 : 1);
    const byStatus = priority(a.status) - priority(b.status);
    if (byStatus !== 0) return byStatus;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const filtered = filter === 'all' ? ordered : ordered.filter((item) => item.status === filter);

  const filterOptions: Array<FilterOption<ApprovalFilter>> = [
    { value: 'all', label: 'Все', count: approvals.length },
    ...FILTER_ORDER.map((status) => ({
      value: status as ApprovalFilter,
      label: approvalStatusMeta[status].label,
      count: statusCounts[status],
    })),
  ];

  const openDialog = (approval: Approval, decision: 'approved' | 'rejected') => {
    if (approval.status !== 'pending') return;
    setComment('');
    setSubmitting(false);
    setDialog({ approval, decision });
  };

  const closeDialog = () => {
    if (submitting) return;
    setDialog(null);
    setComment('');
  };

  const confirmDecision = () => {
    if (!dialog || submitting) return;
    const { approval, decision } = dialog;
    const cleanComment = comment.trim();
    const approved = decision === 'approved';

    setSubmitting(true);

    // Небольшая задержка показывает состояние загрузки и имитирует сохранение решения.
    timerRef.current = window.setTimeout(() => {
      decideApproval(approval.id, decision, cleanComment);
      setSubmitting(false);
      setDialog(null);
      setComment('');
      timerRef.current = null;

      const stageTitle = approval.stageId
        ? stageMap.get(approval.stageId)?.title
        : undefined;
      const amountPart =
        approval.amount !== null ? ` · ${formatMoney(approval.amount)}` : '';

      if (approval.kind === 'extra') {
        pushToast({
          variant: approved ? 'success' : 'info',
          title: approved ? 'Работа согласована' : 'Работа отклонена',
          description: approved
            ? `«${approval.title}»${amountPart}${stageTitle ? ` · этап «${stageTitle}» перейдёт в план` : ''}. Изменения уже в финансах и истории событий.`
            : `«${approval.title}» не войдёт в план работ. Решение и комментарий сохранены в истории объекта.`,
        });
      } else {
        pushToast({
          variant: approved ? 'success' : 'info',
          title: approved ? 'Выбор согласован' : 'Выбор отклонён',
          description: approved
            ? `«${approval.title}» — выбор зафиксирован. Прораб увидит решение в карточке согласования.`
            : `«${approval.title}» — прораб увидит отказ и комментарий и предложит другой вариант.`,
        });
      }
    }, DECISION_DELAY_MS);
  };

  const dialogApproval = dialog?.approval;
  const approvedDecision = dialog?.decision === 'approved';
  const isExtra = dialogApproval?.kind === 'extra';
  const dialogStageTitle =
    dialogApproval?.stageId ? stageMap.get(dialogApproval.stageId)?.title : undefined;

  const dialogTitle = approvedDecision
    ? isExtra
      ? 'Согласовать дополнительную работу?'
      : 'Подтвердить выбор материала?'
    : isExtra
      ? 'Отклонить дополнительную работу?'
      : 'Отклонить выбор материала?';

  const dialogDescription = dialogApproval
    ? approvedDecision
      ? isExtra
        ? `Работа «${dialogApproval.title}»${dialogApproval.amount !== null ? ` на ${formatMoney(dialogApproval.amount)}` : ''} будет добавлена в план${dialogStageTitle ? ` этапа «${dialogStageTitle}»` : ''}. Доплата появится в разделе «Финансы», а событие — в истории объекта.`
        : `Вариант «${dialogApproval.title}» будет согласован и зафиксирован для закупки и работ.`
      : isExtra
        ? `Работа «${dialogApproval.title}» не будет добавлена в план. Стоимость ремонта по договору не изменится.`
        : `Вариант «${dialogApproval.title}» будет отклонён. Прораб увидит комментарий и предложит альтернативу.`
    : '';

  return (
    <>
      <Header
        eyebrow="Решения по объекту"
        title="Согласования"
        subtitle="Дополнительные работы и выбор материалов, которые нужно подтвердить. Решение сразу обновляет этапы, финансы и историю событий."
        actions={
          <StatusBadge
            size="md"
            tone={statusCounts.pending > 0 ? 'warning' : 'success'}
            label={
              statusCounts.pending > 0
                ? `${statusCounts.pending} ${pluralize(statusCounts.pending, ['решение ждёт', 'решения ждут', 'решений ждут'])} вас`
                : 'Все решения приняты'
            }
          />
        }
      />

      <FilterChips
        options={filterOptions}
        value={filter}
        onChange={setFilter}
        ariaLabel="Фильтр согласований по статусу"
        className="mb-5"
      />

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={ClipboardCheck}
            title="В этой категории согласований нет"
            description="Выберите другой фильтр, чтобы увидеть остальные решения по объекту."
            action={
              <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
                <RotateCcw size={14} aria-hidden="true" />
                Показать все согласования
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((approval) => (
            <ApprovalCard
              key={approval.id}
              approval={approval}
              stage={approval.stageId ? stageMap.get(approval.stageId) : undefined}
              onDecide={openDialog}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(dialog)}
        onClose={closeDialog}
        onConfirm={confirmDecision}
        loading={submitting}
        variant={approvedDecision ? 'default' : 'danger'}
        icon={approvedDecision ? CheckCircle2 : XCircle}
        title={dialogTitle}
        description={dialogDescription}
        confirmLabel={
          approvedDecision ? (isExtra ? 'Согласовать' : 'Подтвердить') : 'Отклонить'
        }
        cancelLabel="Отмена"
        details={
          dialogApproval ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-[#FBFAF7] px-3.5 py-3">
                <span className="text-[12.5px] text-muted">
                  {isExtra ? 'Доплата к смете' : 'Стоимость'}
                </span>
                <span className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink tabular-nums">
                  {dialogApproval.amount !== null
                    ? formatMoney(dialogApproval.amount)
                    : 'Без доплаты'}
                </span>
              </div>

              <label
                htmlFor="approval-comment"
                className="mt-4 block text-[12.5px] font-medium text-ink"
              >
                Комментарий для прораба{' '}
                <span className="font-normal text-muted">— необязательно</span>
              </label>
              <textarea
                id="approval-comment"
                rows={3}
                maxLength={300}
                value={comment}
                disabled={submitting}
                onChange={(event) => setComment(event.target.value)}
                placeholder={
                  approvedDecision
                    ? 'Например: согласовано, начинайте подготовку'
                    : 'Например: вернёмся к этому вопросу позже'
                }
                className="input-base mt-1.5 resize-none"
              />
              <p className="mt-1.5 text-right text-[11.5px] text-muted tabular-nums">
                {comment.length} / 300
              </p>
            </div>
          ) : undefined
        }
      />
    </>
  );
}

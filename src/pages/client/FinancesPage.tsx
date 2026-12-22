import { ArrowUpRight, FileText, Info, RotateCcw, Wrench } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FinancialSummary } from '../../components/FinancialSummary';
import { Header } from '../../components/layout/Header';
import { Button, buttonClasses } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { FilterChips, type FilterOption } from '../../components/ui/FilterChips';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAppStore } from '../../store/useAppStore';
import type { ApprovalStatus, PaymentStatus } from '../../types';
import { cn, formatDateLong, formatMoney, pluralize } from '../../utils/format';
import { getFinanceSummary } from '../../utils/finance';
import { approvalStatusMeta, paymentStatusMeta } from '../../utils/status';

type PaymentFilter = 'all' | PaymentStatus;

const PAYMENT_FILTER_ORDER: PaymentStatus[] = ['paid', 'pending', 'planned'];

export function FinancesPage() {
  const payments = useAppStore((state) => state.payments);
  const approvals = useAppStore((state) => state.approvals);
  const stages = useAppStore((state) => state.stages);

  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');

  const summary = getFinanceSummary(payments, approvals);
  const stageMap = new Map(stages.map((stage) => [stage.id, stage]));

  const paymentCounts: Record<PaymentStatus, number> = { paid: 0, pending: 0, planned: 0 };
  for (const payment of payments) paymentCounts[payment.status] += 1;

  const paymentOptions: Array<FilterOption<PaymentFilter>> = [
    { value: 'all', label: 'Все платежи', count: payments.length },
    ...PAYMENT_FILTER_ORDER.map((status) => ({
      value: status as PaymentFilter,
      label: paymentStatusMeta[status].label,
      count: paymentCounts[status],
    })),
  ];

  const orderedPayments = [...payments].sort((a, b) => a.date.localeCompare(b.date));
  const filteredPayments =
    paymentFilter === 'all'
      ? orderedPayments
      : orderedPayments.filter((payment) => payment.status === paymentFilter);

  const extraApprovedCount = summary.extraItems.filter((item) => item.status === 'approved').length;
  const extraPendingCount = summary.extraItems.filter((item) => item.status === 'pending').length;

  const extraTiles: Array<{
    label: string;
    value: number;
    caption: string;
    status: ApprovalStatus;
    accent: string;
  }> = [
    {
      label: 'Согласовано',
      value: summary.extraApproved,
      caption: `${extraApprovedCount} ${pluralize(extraApprovedCount, ['работа', 'работы', 'работ'])} · учтено в итоге`,
      status: 'approved',
      accent: 'border-[#D5E4DA] bg-success-soft/60',
    },
    {
      label: 'На согласовании',
      value: summary.extraPending,
      caption:
        extraPendingCount > 0
          ? `${extraPendingCount} ${pluralize(extraPendingCount, ['работа ждёт', 'работы ждут', 'работ ждут'])} решения`
          : 'Нет работ на рассмотрении',
      status: 'pending',
      accent: 'border-[#EDDFC7] bg-warning-soft/60',
    },
    {
      label: 'Отклонено',
      value: summary.extraRejected,
      caption: 'В итоговую стоимость не входит',
      status: 'rejected',
      accent: 'border-line bg-[#FBFAF7]',
    },
  ];

  return (
    <>
      <Header
        eyebrow="Бюджет"
        title="Финансы"
        subtitle="Смета, платежи и дополнительные расходы. Все суммы привязаны к договору № 124-12/26 и обновляются автоматически после согласований."
        actions={
          <Link
            to="/client/documents"
            className={buttonClasses({ variant: 'secondary' })}
          >
            <FileText size={15} aria-hidden="true" />
            Договор и смета
          </Link>
        }
      />

      <div className="space-y-5">
        <FinancialSummary />

        {/* График платежей */}
        <section className="card p-5 sm:p-6" aria-label="График платежей">
          <SectionHeading
            title="График платежей"
            subtitle="Платежи по договору № 124-12/26. Даты и суммы зафиксированы сметой."
            action={
              <span className="hidden whitespace-nowrap rounded-full border border-line bg-[#FBFAF7] px-2.5 py-1 text-[11.5px] text-muted tabular-nums sm:inline-flex">
                {payments.length} {pluralize(payments.length, ['платёж', 'платежа', 'платежей'])}
              </span>
            }
          />

          <FilterChips
            options={paymentOptions}
            value={paymentFilter}
            onChange={setPaymentFilter}
            ariaLabel="Фильтр платежей по статусу"
            className="mt-4"
          />

          {filteredPayments.length === 0 ? (
            <EmptyState
              compact
              icon={FileText}
              title="Платежей с этим статусом нет"
              description="Выберите другой статус, чтобы увидеть остальные платежи по договору."
              action={
                <Button variant="secondary" size="sm" onClick={() => setPaymentFilter('all')}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Показать все платежи
                </Button>
              }
            />
          ) : (
            <>
              {/* Таблица для планшетов и десктопа */}
              <div className="mt-4 hidden md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line">
                      <th
                        scope="col"
                        className="pb-2.5 pr-4 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
                      >
                        Назначение
                      </th>
                      <th
                        scope="col"
                        className="px-4 pb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
                      >
                        Дата
                      </th>
                      <th
                        scope="col"
                        className="px-4 pb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
                      >
                        Статус
                      </th>
                      <th
                        scope="col"
                        className="pb-2.5 pl-4 text-right text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted"
                      >
                        Сумма
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((payment) => {
                      const meta = paymentStatusMeta[payment.status];
                      return (
                        <tr key={payment.id} className="border-b border-line-soft last:border-0">
                          <td className="py-3.5 pr-4">
                            <p className="text-[13.5px] font-medium leading-snug text-ink">
                              {payment.purpose}
                            </p>
                            <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
                              {payment.note}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-top text-[13px] text-[#4E4F4A] tabular-nums">
                            {formatDateLong(payment.date)}
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <StatusBadge label={meta.label} tone={meta.tone} />
                          </td>
                          <td className="whitespace-nowrap py-3.5 pl-4 text-right align-top font-display text-[15px] font-semibold tracking-[-0.01em] text-ink tabular-nums">
                            {formatMoney(payment.amount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Карточки для мобильных */}
              <ul className="mt-4 space-y-3 md:hidden">
                {filteredPayments.map((payment) => {
                  const meta = paymentStatusMeta[payment.status];
                  return (
                    <li
                      key={payment.id}
                      className="rounded-xl border border-line bg-[#FBFAF7] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[13.5px] font-medium leading-snug text-ink">
                          {payment.purpose}
                        </p>
                        <span className="shrink-0 whitespace-nowrap font-display text-[15px] font-semibold tracking-[-0.01em] text-ink tabular-nums">
                          {formatMoney(payment.amount)}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-muted">{payment.note}</p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[12px] text-[#5F5F59] tabular-nums">
                          {formatDateLong(payment.date)}
                        </span>
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>

        {/* Дополнительные расходы */}
        <section className="card p-5 sm:p-6" aria-label="Дополнительные расходы">
          <SectionHeading
            title="Дополнительные расходы"
            subtitle="Работы сверх основной сметы. Суммы автоматически берутся из раздела «Согласования»."
            action={
              extraPendingCount > 0 ? (
                <Link
                  to="/client/approvals"
                  className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                >
                  К согласованиям
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              ) : undefined
            }
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {extraTiles.map((tile) => (
              <div key={tile.status} className={cn('rounded-xl border p-4', tile.accent)}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11.5px] font-medium text-muted">{tile.label}</p>
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      tile.status === 'approved'
                        ? 'bg-success'
                        : tile.status === 'pending'
                          ? 'bg-warning'
                          : 'bg-[#B9B6AD]',
                    )}
                    aria-hidden="true"
                  />
                </div>
                <p
                  className={cn(
                    'mt-2 font-display text-[21px] font-semibold leading-none tracking-[-0.02em] tabular-nums sm:text-[23px]',
                    tile.status === 'rejected' ? 'text-[#77766F]' : 'text-ink',
                  )}
                >
                  {formatMoney(tile.value)}
                </p>
                <p className="mt-2 text-[11.5px] leading-snug text-muted">{tile.caption}</p>
              </div>
            ))}
          </div>

          {summary.extraItems.length === 0 ? (
            <EmptyState
              compact
              icon={FileText}
              title="Дополнительных расходов нет"
              description="Если прораб предложит работы сверх сметы, они появятся здесь и в разделе «Согласования»."
            />
          ) : (
            <ul className="mt-4 divide-y divide-line-soft border-t border-line-soft">
              {summary.extraItems.map((approval) => {
                const meta = approvalStatusMeta[approval.status];
                const stage = approval.stageId ? stageMap.get(approval.stageId) : undefined;
                return (
                  <li
                    key={approval.id}
                    className="flex flex-col gap-2.5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={cn(
                          'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border',
                          approval.status === 'approved'
                            ? 'border-[#D5E4DA] bg-success-soft text-success'
                            : approval.status === 'pending'
                              ? 'border-[#EDDFC7] bg-warning-soft text-warning'
                              : 'border-line bg-[#F5F3EE] text-[#88877F]',
                        )}
                      >
                        <Wrench size={16} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium leading-snug text-ink">
                          {approval.title}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-muted">
                          Инициатор — {approval.initiator} · {formatDateLong(approval.createdAt)}
                          {stage ? ` · Этап ${String(stage.order).padStart(2, '0')} «${stage.title}»` : ''}
                          {approval.decidedAt ? ` · Решение ${formatDateLong(approval.decidedAt)}` : ''}
                        </p>
                        {approval.clientComment && (
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#66665F]">
                            «{approval.clientComment}»
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 pl-12 sm:flex-col sm:items-end sm:gap-1.5 sm:pl-0">
                      <span
                        className={cn(
                          'font-display text-[16px] font-semibold tracking-[-0.01em] tabular-nums',
                          approval.status === 'rejected'
                            ? 'text-muted line-through decoration-[#B9B6AD]'
                            : 'text-ink',
                        )}
                      >
                        {approval.amount !== null ? formatMoney(approval.amount) : '—'}
                      </span>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-line bg-[#FBFAF7] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Info size={15} className="mt-0.5 shrink-0 text-[#8B8A83]" aria-hidden="true" />
              <p className="text-[12.5px] leading-relaxed text-[#5F5F59]">
                {summary.extraPending > 0 ? (
                  <>
                    Если согласовать все работы на рассмотрении, итоговая стоимость составит{' '}
                    <span className="font-medium text-ink">
                      {formatMoney(summary.totalWithAllExtras)}
                    </span>
                    . Сейчас с учётом согласованных допработ —{' '}
                    {formatMoney(summary.totalWithApprovedExtras)}.
                  </>
                ) : (
                  <>
                    Все решения по дополнительным работам приняты. Итоговая стоимость с учётом
                    согласованных работ —{' '}
                    <span className="font-medium text-ink">
                      {formatMoney(summary.totalWithApprovedExtras)}
                    </span>
                    .
                  </>
                )}
              </p>
            </div>
            <div className="flex shrink-0 items-baseline justify-between gap-3 border-t border-line pt-3 sm:flex-col sm:items-end sm:gap-0.5 sm:border-0 sm:pt-0">
              <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                Итого с допработами
              </span>
              <span className="font-display text-[21px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
                {formatMoney(summary.totalWithApprovedExtras)}
              </span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

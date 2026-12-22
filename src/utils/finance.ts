import { OBJECT_INFO } from '../data/seed';
import type { Approval, Payment } from '../types';

export interface FinanceSummaryData {
  contractTotal: number;
  paid: number;
  paidPercent: number;
  remaining: number;
  pending: number;
  planned: number;
  nextPending: Payment | undefined;
  extraItems: Approval[];
  extraApproved: number;
  extraPending: number;
  extraRejected: number;
  totalWithApprovedExtras: number;
  totalWithAllExtras: number;
}

/**
 * Сводит финансы из платежей и согласований.
 * Допрасходы не дублируются в платежах: они всегда вычисляются из согласований.
 */
export function getFinanceSummary(payments: Payment[], approvals: Approval[]): FinanceSummaryData {
  const contractTotal = OBJECT_INFO.contractTotal;

  let paid = 0;
  let pending = 0;
  let planned = 0;
  for (const payment of payments) {
    if (payment.status === 'paid') paid += payment.amount;
    else if (payment.status === 'pending') pending += payment.amount;
    else planned += payment.amount;
  }

  const remaining = Math.max(0, contractTotal - paid);
  const paidPercent = contractTotal > 0 ? Math.round((paid / contractTotal) * 100) : 0;

  const extraItems = approvals
    .filter((approval) => approval.kind === 'extra')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  let extraApproved = 0;
  let extraPending = 0;
  let extraRejected = 0;
  for (const item of extraItems) {
    const amount = item.amount ?? 0;
    if (item.status === 'approved') extraApproved += amount;
    else if (item.status === 'pending') extraPending += amount;
    else extraRejected += amount;
  }

  const nextPending = payments
    .filter((payment) => payment.status === 'pending')
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return {
    contractTotal,
    paid,
    paidPercent,
    remaining,
    pending,
    planned,
    nextPending,
    extraItems,
    extraApproved,
    extraPending,
    extraRejected,
    totalWithApprovedExtras: contractTotal + extraApproved,
    totalWithAllExtras: contractTotal + extraApproved + extraPending,
  };
}

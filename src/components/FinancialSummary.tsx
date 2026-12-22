import { CalendarClock, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { cn, formatDateLong, formatMoney } from '../utils/format';
import { getFinanceSummary } from '../utils/finance';
import { ProgressBar } from './ui/ProgressBar';

const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

interface FinancialSummaryProps {
  /** full — карточка для раздела «Финансы», compact — компактный блок для обзора. */
  variant?: 'full' | 'compact';
}

export function FinancialSummary({ variant = 'full' }: FinancialSummaryProps) {
  const payments = useAppStore((state) => state.payments);
  const approvals = useAppStore((state) => state.approvals);
  const summary = getFinanceSummary(payments, approvals);

  const {
    contractTotal,
    paid,
    paidPercent,
    remaining,
    pending,
    nextPending,
  } = summary;

  if (variant === 'compact') {
    return (
      <div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
              Договор
            </p>
            <p className="mt-1.5 font-display text-[14px] font-semibold leading-none tracking-[-0.015em] text-ink tabular-nums sm:text-[15px]">
              {formatMoney(contractTotal)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
              Оплачено
            </p>
            <p className="mt-1.5 font-display text-[14px] font-semibold leading-none tracking-[-0.015em] text-ink tabular-nums sm:text-[15px]">
              {formatMoney(paid)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
              Остаток
            </p>
            <p className="mt-1.5 font-display text-[14px] font-semibold leading-none tracking-[-0.015em] text-ink tabular-nums sm:text-[15px]">
              {formatMoney(remaining)}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[12px]">
            <span className="text-[#5F5F59]">Оплачено {paidPercent}% сметы</span>
            <span className="text-muted tabular-nums">{formatMoney(remaining)} к оплате</span>
          </div>
          <ProgressBar
            value={paidPercent}
            tone="forest"
            size="sm"
            label={`Оплачено ${paidPercent}% стоимости договора`}
          />
        </div>

        {nextPending && (
          <p className="mt-3.5 flex items-start gap-2 border-t border-line-soft pt-3 text-[12px] leading-relaxed text-muted">
            <CalendarClock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Ближайший платёж —{' '}
              <span className="font-medium text-[#4E4F4A]">{formatDateLong(nextPending.date)}</span>
              , {formatMoney(nextPending.amount)}
            </span>
          </p>
        )}
      </div>
    );
  }

  const dash = (paidPercent / 100) * DONUT_CIRCUMFERENCE;
  const tiles = [
    {
      label: 'Стоимость по договору',
      value: contractTotal,
      caption: 'Фиксированная смета · 13 этапов работ',
      accent: false,
    },
    {
      label: 'Оплачено',
      value: paid,
      caption: `${paidPercent}% от стоимости договора`,
      accent: true,
    },
    {
      label: 'Остаток к оплате',
      value: remaining,
      caption: pending > 0 ? `В т.ч. ${formatMoney(pending)} — ближайший платёж` : 'Все платежи внесены',
      accent: false,
    },
  ];

  return (
    <section className="card p-5 sm:p-6 lg:p-7" aria-label="Финансовая сводка">
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Бюджет ремонта</p>
              <h2 className="mt-1.5 font-display text-[21px] font-semibold tracking-[-0.02em] text-ink sm:text-[23px]">
                Финансовая картина
              </h2>
            </div>
            {nextPending && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#FBFAF7] px-3 py-1.5 text-[11.5px] text-[#66665F]">
                <CalendarClock size={13} aria-hidden="true" />
                Ближайший платёж —{' '}
                <span className="font-medium text-ink">{formatDateLong(nextPending.date)}</span>
              </span>
            )}
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            {tiles.map((tile) => (
              <div
                key={tile.label}
                className={cn(
                  'rounded-xl border p-4',
                  tile.accent
                    ? 'border-[#D3E0D8] bg-forest-soft/60'
                    : 'border-line bg-[#FBFAF7]',
                )}
              >
                <dt className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
                  {tile.accent && (
                    <CheckCircle2 size={13} className="text-success" aria-hidden="true" />
                  )}
                  {tile.label}
                </dt>
                <dd className="mt-2 font-display text-[21px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums sm:text-[23px]">
                  {formatMoney(tile.value)}
                </dd>
                <dd className="mt-2 text-[11.5px] leading-snug text-muted">{tile.caption}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-[12px] text-muted">
              <span>Оплачено {paidPercent}% от стоимости договора</span>
              <span className="tabular-nums">
                {formatMoney(paid)} из {formatMoney(contractTotal)}
              </span>
            </div>
            <ProgressBar
              value={paidPercent}
              tone="forest"
              size="lg"
              label={`Оплачено ${paidPercent}% стоимости договора`}
            />
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 border-t border-line pt-6 lg:flex-col lg:gap-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
            <svg
              viewBox="0 0 140 140"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Оплачено ${paidPercent}% стоимости договора`}
            >
              <circle
                cx="70"
                cy="70"
                r={DONUT_RADIUS}
                fill="none"
                stroke="#ECE9E1"
                strokeWidth="14"
              />
              <circle
                cx="70"
                cy="70"
                r={DONUT_RADIUS}
                fill="none"
                stroke="#24382F"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${DONUT_CIRCUMFERENCE}`}
                className="transition-[stroke-dasharray] duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[30px] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
                {paidPercent}%
              </span>
              <span className="mt-1.5 text-[11px] text-muted">оплачено</span>
            </div>
          </div>

          <ul className="space-y-2.5 text-[12.5px]">
            <li className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-forest" aria-hidden="true" />
              <span className="text-[#5F5F59]">Оплачено</span>
              <span className="ml-auto pl-4 font-medium text-ink tabular-nums">
                {formatMoney(paid)}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#DAD6CC]" aria-hidden="true" />
              <span className="text-[#5F5F59]">Остаток</span>
              <span className="ml-auto pl-4 font-medium text-ink tabular-nums">
                {formatMoney(remaining)}
              </span>
            </li>
            {nextPending && (
              <li className="flex items-center gap-2.5 border-t border-line-soft pt-2.5 text-[11.5px] text-muted">
                <CalendarClock size={13} className="shrink-0" aria-hidden="true" />
                <span>Платёж {formatDateLong(nextPending.date)}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

import {
  ArrowLeft,
  Building2,
  CalendarRange,
  Clock3,
  Info,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Ruler,
  ScrollText,
  ShieldCheck,
  Volume2,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../../components/layout/Header';
import { Avatar } from '../../components/ui/Avatar';
import { buttonClasses } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { FOREMAN, MASTERS, OBJECT_INFO, SITE_RULES } from '../../data/seed';
import { useAppStore } from '../../store/useAppStore';
import type { Master } from '../../types';
import { formatDateRange, pluralize } from '../../utils/format';
import { calcOverallProgress } from '../../utils/progress';
import type { BadgeTone } from '../../utils/status';

const MASTER_STATUS_TONE: Record<Master['status'], BadgeTone> = {
  'На объекте': 'success',
  'По графику': 'info',
  'С 9 января': 'neutral',
};

function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

interface AccessItemProps {
  icon: LucideIcon;
  label: string;
  text: string;
}

function AccessItem({ icon: Icon, label, text }: AccessItemProps) {
  return (
    <li className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#FBFAF7] text-[#66665F]">
        <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-[#5F5F59]">{label}</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-[#4E4F4A]">{text}</p>
      </div>
    </li>
  );
}

export function SitePage() {
  const stages = useAppStore((state) => state.stages);
  const overall = calcOverallProgress(stages);

  const objectDetails: Array<{ icon: LucideIcon; label: string; value: string }> = [
    { icon: MapPin, label: 'Адрес', value: OBJECT_INFO.address },
    { icon: Ruler, label: 'Площадь квартиры', value: `${OBJECT_INFO.area} м²` },
    {
      icon: CalendarRange,
      label: 'Сроки работ',
      value: formatDateRange(OBJECT_INFO.startDate, OBJECT_INFO.endDate),
    },
    { icon: Building2, label: 'Текущая фаза', value: OBJECT_INFO.currentPhase },
    { icon: Clock3, label: 'График работ', value: OBJECT_INFO.workHours },
    { icon: Volume2, label: 'Шумные работы', value: OBJECT_INFO.quietHours },
  ];

  return (
    <>
      <Header
        eyebrow="Объект"
        title="Информация об объекте"
        subtitle="Адрес, график работ, команда и правила на объекте — всё, что нужно знать мастеру перед сменой."
        actions={
          <a
            href={FOREMAN.phoneHref}
            className={buttonClasses({ variant: 'secondary' })}
            aria-label="Позвонить прорабу Михаилу Петрову"
          >
            <Phone size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Позвонить прорабу</span>
            <span className="sm:hidden">Позвонить</span>
          </a>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Основная колонка */}
        <div className="min-w-0 space-y-5">
          {/* Тёмная карточка объекта */}
          <section
            className="rounded-2xl bg-forest p-5 text-cream shadow-card sm:p-7"
            aria-label="Объект"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/50">
                  Объект
                </p>
                <h2 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.025em] text-cream sm:text-[32px]">
                  {OBJECT_INFO.name}, кв. 124
                </h2>
                <p className="mt-2 flex items-start gap-2 text-[13.5px] leading-relaxed text-cream/70">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-cream/50" aria-hidden="true" />
                  {OBJECT_INFO.address}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-cream/85 tabular-nums">
                {OBJECT_INFO.area} м²
              </span>
            </div>

            <div className="mt-6 grid gap-x-6 gap-y-4 border-t border-white/10 pt-5 sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/45">
                  Готовность ремонта
                </p>
                <p className="mt-1 font-display text-[28px] font-semibold leading-none tracking-[-0.02em] text-cream tabular-nums">
                  {overall}%
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/45">
                  Сроки работ
                </p>
                <p className="mt-1.5 text-[14px] font-medium leading-snug text-cream">
                  {formatDateRange(OBJECT_INFO.startDate, OBJECT_INFO.endDate)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/45">
                  График на объекте
                </p>
                <p className="mt-1.5 text-[14px] font-medium leading-snug text-cream">
                  {OBJECT_INFO.workHours}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <ProgressBar
                value={overall}
                tone="cream"
                trackClassName="bg-white/15"
                label="Готовность ремонта"
              />
            </div>
          </section>

          {/* Параметры объекта */}
          <section className="card p-5 sm:p-6" aria-label="Параметры объекта">
            <SectionHeading
              title="Параметры объекта"
              subtitle="Основные данные по квартире и организации работ"
            />
            <dl className="mt-4 grid gap-x-5 gap-y-4 border-t border-line-soft pt-4 sm:grid-cols-2">
              {objectDetails.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#FBFAF7] text-[#66665F]">
                      <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-[13.5px] leading-relaxed text-[#3D3E3A]">
                        {item.value}
                      </dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          </section>

          {/* Команда на объекте */}
          <section className="card overflow-hidden" aria-label="Команда на объекте">
            <div className="p-5 pb-4 sm:p-6 sm:pb-4">
              <SectionHeading
                title="Команда на объекте"
                subtitle="Мастера и прораб, которые сейчас работают на объекте"
                action={
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#FBFAF7] px-2.5 py-1 text-[11.5px] font-medium text-[#5F5F59] tabular-nums">
                    {MASTERS.length}{' '}
                    {pluralize(MASTERS.length, ['специалист', 'специалиста', 'специалистов'])}
                  </span>
                }
              />
            </div>

            <ul className="divide-y divide-line-soft border-t border-line-soft">
              {MASTERS.map((master) => (
                <li
                  key={master.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3.5 transition-colors hover:bg-[#FBFAF7] sm:flex-nowrap sm:px-6"
                >
                  <Avatar name={master.name} tone={master.tone} size="md" />
                  <div className="min-w-0 flex-1 basis-[190px]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-[13.5px] font-medium text-ink">{master.name}</p>
                      <StatusBadge
                        label={master.status}
                        tone={MASTER_STATUS_TONE[master.status]}
                      />
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{master.role}</p>
                  </div>
                  <a
                    href={phoneHref(master.phone)}
                    className="focus-ring inline-flex h-9 shrink-0 items-center gap-2 rounded-[10px] border border-line bg-white px-3 text-[12.5px] font-medium text-ink transition-colors hover:border-[#D2CEC3] hover:bg-[#FBFAF7]"
                    aria-label={`Позвонить: ${master.name}, ${master.phone}`}
                  >
                    <Phone size={14} className="text-forest" aria-hidden="true" />
                    <span className="tabular-nums">{master.phone}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Правила на объекте */}
          <section className="card p-5 sm:p-6" aria-label="Правила на объекте">
            <SectionHeading
              title="Правила на объекте"
              subtitle="Их соблюдение помогает избежать замечаний управляющей компании и соседей"
              action={
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-[#FBFAF7] text-[#66665F]">
                  <ScrollText size={18} strokeWidth={1.8} aria-hidden="true" />
                </span>
              }
            />
            <ol className="mt-4 space-y-2.5">
              {SITE_RULES.map((rule, index) => (
                <li
                  key={rule}
                  className="flex gap-3 rounded-xl border border-line-soft bg-[#FBFAF7] p-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D3E0D8] bg-forest-soft font-display text-[11.5px] font-semibold text-forest tabular-nums">
                    {index + 1}
                  </span>
                  <p className="text-[13px] leading-relaxed text-[#4E4F4A]">{rule}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Боковая колонка */}
        <aside className="min-w-0 space-y-5">
          {/* Прораб */}
          <section className="card p-5" aria-label="Прораб объекта">
            <p className="eyebrow">Ваш прораб</p>
            <div className="mt-4 flex items-center gap-3.5">
              <Avatar name={FOREMAN.name} tone="forest" size="lg" />
              <div className="min-w-0">
                <p className="font-display text-[17px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                  {FOREMAN.name}
                </p>
                <p className="mt-0.5 text-[12.5px] text-muted">{FOREMAN.role}</p>
              </div>
            </div>

            <p className="mt-4 text-[13px] leading-relaxed text-[#4E4F4A]">
              Отвечает за график, качество работ и приёмку этапов. На связи ежедневно с 09:00 до
              19:00.
            </p>

            <a
              href={FOREMAN.phoneHref}
              className="focus-ring mt-3 inline-flex items-center gap-2 rounded-lg text-[13.5px] font-medium text-ink tabular-nums transition-colors hover:text-forest"
            >
              <Phone size={14} className="text-forest" aria-hidden="true" />
              {FOREMAN.phone}
            </a>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <a
                href={FOREMAN.phoneHref}
                className={buttonClasses({ variant: 'secondary', size: 'sm' })}
              >
                <Phone size={14} aria-hidden="true" />
                Позвонить
              </a>
              <Link to="/worker/messages" className={buttonClasses({ size: 'sm' })}>
                <MessageSquare size={14} aria-hidden="true" />
                Написать
              </Link>
            </div>
          </section>

          {/* Доступ и логистика */}
          <section className="card p-5" aria-label="Доступ и логистика">
            <SectionHeading
              title="Доступ и логистика"
              subtitle="Пропуск, лифт и шумные работы"
            />
            <ul className="mt-4 space-y-3.5">
              <AccessItem icon={ShieldCheck} label="Пропуск на объект" text={OBJECT_INFO.passNote} />
              <AccessItem icon={Package} label="Лифт и лестница" text={OBJECT_INFO.elevatorNote} />
              <AccessItem icon={Volume2} label="Шумные работы" text={OBJECT_INFO.quietHours} />
            </ul>
            <p className="mt-4 flex gap-2.5 rounded-xl border border-line-soft bg-[#FBFAF7] p-3.5 text-[12.5px] leading-relaxed text-[#5F5F59]">
              <Info size={15} className="mt-0.5 shrink-0 text-[#8B8A83]" aria-hidden="true" />
              <span>
                Если нужен доступ вне графика или дополнительный пропуск для подрядчика — напишите
                прорабу заранее.
              </span>
            </p>
          </section>

          <Link
            to="/worker"
            className={buttonClasses({ variant: 'secondary', className: 'w-full' })}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Вернуться к задачам дня
          </Link>
        </aside>
      </div>
    </>
  );
}

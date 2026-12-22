const MOSCOW_TZ = 'Europe/Moscow';

export const DEMO_TODAY = '2026-12-22';

const MONTHS_GEN = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const MONTHS_SHORT = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

const WEEKDAYS = [
  'воскресенье',
  'понедельник',
  'вторник',
  'среда',
  'четверг',
  'пятница',
  'суббота',
];

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function getDateParts(input: string | Date): DateParts {
  if (typeof input === 'string') {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
    if (dateOnly) {
      return {
        year: Number(dateOnly[1]),
        month: Number(dateOnly[2]),
        day: Number(dateOnly[3]),
        hour: 0,
        minute: 0,
      };
    }
  }

  const date = input instanceof Date ? input : new Date(input);
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: MOSCOW_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
  };
}

export function dateKeyMoscow(input: string | Date): string {
  const { year, month, day } = getDateParts(input);
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function todayKey(): string {
  return dateKeyMoscow(new Date());
}

export function addDaysToKey(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function weekdayIndex(parts: DateParts): number {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

export function formatMoney(value: number): string {
  return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value)} ₽`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value);
}

export function formatDateLong(input: string): string {
  const { year, month, day } = getDateParts(input);
  return `${day} ${MONTHS_GEN[month - 1]} ${year}`;
}

export function formatDateShort(input: string): string {
  const { year, month, day } = getDateParts(input);
  return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
}

export function formatDateNumeric(input: string): string {
  const { year, month, day } = getDateParts(input);
  return `${pad(day)}.${pad(month)}.${year}`;
}

export function formatDayHeading(input: string): string {
  const { month, day } = getDateParts(input);
  return `${day} ${MONTHS_GEN[month - 1]}`;
}

export function formatWeekday(input: string): string {
  return WEEKDAYS[weekdayIndex(getDateParts(input))];
}

export function formatTime(input: string): string {
  const { hour, minute } = getDateParts(input);
  return `${pad(hour)}:${pad(minute)}`;
}

export function formatDateTime(input: string): string {
  return `${formatDateLong(input)}, ${formatTime(input)}`;
}

export function formatDateTimeNumeric(input: string): string {
  return `${formatDateNumeric(input)}, ${formatTime(input)}`;
}

export function formatDateRange(start: string, end: string): string {
  const a = getDateParts(start);
  const b = getDateParts(end);
  if (a.year === b.year && a.month === b.month) {
    return `${a.day}–${b.day} ${MONTHS_SHORT[a.month - 1]} ${a.year}`;
  }
  if (a.year === b.year) {
    return `${a.day} ${MONTHS_SHORT[a.month - 1]} — ${b.day} ${MONTHS_SHORT[b.month - 1]} ${a.year}`;
  }
  return `${a.day} ${MONTHS_SHORT[a.month - 1]} ${a.year} — ${b.day} ${MONTHS_SHORT[b.month - 1]} ${b.year}`;
}

export function formatEventTime(input: string): string {
  const key = dateKeyMoscow(input);
  const today = todayKey();
  const yesterday = addDaysToKey(today, -1);
  if (key === today) return `Сегодня, ${formatTime(input)}`;
  if (key === yesterday) return `Вчера, ${formatTime(input)}`;
  const { year, month, day } = getDateParts(input);
  const currentYear = getDateParts(new Date()).year;
  return `${day} ${MONTHS_GEN[month - 1]}${year !== currentYear ? ` ${year}` : ''}, ${formatTime(input)}`;
}

export function formatChatDay(input: string): string {
  const key = dateKeyMoscow(input);
  const today = todayKey();
  const yesterday = addDaysToKey(today, -1);
  if (key === today) return 'Сегодня';
  if (key === yesterday) return 'Вчера';
  const { year, month, day } = getDateParts(input);
  const currentYear = getDateParts(new Date()).year;
  return `${day} ${MONTHS_GEN[month - 1]}${year !== currentYear ? ` ${year}` : ''}`;
}

export function formatTaskDue(input: string, baseDay: string = DEMO_TODAY): string {
  const key = dateKeyMoscow(input);
  if (key === baseDay) return `Сегодня, до ${formatTime(input)}`;
  if (key === addDaysToKey(baseDay, 1)) return `Завтра, ${formatTime(input)}`;
  const { month, day } = getDateParts(input);
  return `${day} ${MONTHS_GEN[month - 1]}, ${formatTime(input)}`;
}

export function formatTaskDueCompact(input: string, baseDay: string = DEMO_TODAY): string {
  const key = dateKeyMoscow(input);
  if (key === baseDay) return `Сегодня, ${formatTime(input)}`;
  if (key === addDaysToKey(baseDay, 1)) return `Завтра, ${formatTime(input)}`;
  const { month, day } = getDateParts(input);
  return `${day} ${MONTHS_SHORT[month - 1]}, ${formatTime(input)}`;
}

export function daysBetween(fromKey: string, toKey: string): number {
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  const from = Date.UTC(fy, fm - 1, fd);
  const to = Date.UTC(ty, tm - 1, td);
  return Math.round((to - from) / 86_400_000);
}

export function pluralize(count: number, forms: [string, string, string]): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

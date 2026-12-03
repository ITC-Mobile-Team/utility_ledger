import { dictionaries, getMonthName } from '@/i18n/format';
import type { AppLanguage } from '@/i18n/types';
import { type MonthKey, parseMonthKey } from '@/services/ledger';
import { dateToMonthKey } from './period';
import type { AnalyticsPeriod, CalendarDate } from './types';

const capitalize = (text: string) =>
  text.charAt(0).toLocaleUpperCase() + text.slice(1);

// Назва місяця всередині фрази: українською з малої («січень – серпень»),
// англійською назви місяців завжди з великої
const monthInText = (month: MonthKey, language: AppLanguage) => {
  const name = getMonthName(month, language);
  return language === 'uk' ? name.toLocaleLowerCase('uk') : name;
};

// «1 бер 2026» / «1 Mar 2026»
export const formatShortDate = (
  { year, monthIndex, day }: CalendarDate,
  language: AppLanguage,
) =>
  `${day} ${dictionaries[language].format.monthsShort[monthIndex] ?? ''} ${year}`;

// «Бер» / «Mar» — підпис стовпчика графіка
export const formatMonthShort = (month: MonthKey, language: AppLanguage) =>
  capitalize(
    dictionaries[language].format.monthsShort[
      parseMonthKey(month).monthIndex
    ] ?? '',
  );

// «січень – серпень» / «January – August» — проміжок місяців усередині фрази
export const formatMonthRange = (
  from: MonthKey,
  to: MonthKey,
  language: AppLanguage,
) =>
  from === to
    ? monthInText(from, language)
    : `${monthInText(from, language)} – ${monthInText(to, language)}`;

// «Січень – серпень 2026», «Листопад 2025 – березень 2026», «Серпень 2026»
export const formatPeriodMonths = (
  { start, end }: AnalyticsPeriod,
  language: AppLanguage,
) => {
  const from = dateToMonthKey(start);
  const to = dateToMonthKey(end);
  if (from === to) return `${getMonthName(to, language)} ${end.year}`;
  const fromName = getMonthName(from, language);
  const toName = monthInText(to, language);
  return start.year === end.year
    ? `${fromName} – ${toName} ${end.year}`
    : `${fromName} ${start.year} – ${toName} ${end.year}`;
};

import type { MonthKey } from './types';

export const toMonthKey = (date: Date): MonthKey =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

export const parseMonthKey = (month: MonthKey) => {
  const [year = 0, monthNumber = 1] = month.split('-').map(Number);
  return { year, monthIndex: monthNumber - 1 };
};

export const isMonthKey = (value: string): value is MonthKey =>
  /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

// «2026-01» → «2025-12»
export const getPreviousMonth = (month: MonthKey): MonthKey => {
  const { year, monthIndex } = parseMonthKey(month);
  return toMonthKey(new Date(year, monthIndex - 1, 1));
};

export const getDaysInMonth = (month: MonthKey) => {
  const { year, monthIndex } = parseMonthKey(month);
  return new Date(year, monthIndex + 1, 0).getDate();
};

// Розбір суми з поля вводу: «4,32» або «4.32» → 432 копійки; null, якщо
// введення некоректне. Не залежить від мови: сирий рядок поля ніколи не має
// роздільника тисяч (у поле значення підставляє formatMoneyInput)
export const parseMoney = (text: string): number | null => {
  const normalized = text.replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(normalized)) return null;
  return Math.round(Number(normalized) * 100);
};

// Формати, що залежать від мови (місяці, суми, тарифи, адреси, множина), —
// у src/i18n/format.ts і через `useI18n().format` (docs/patterns/localization.md)

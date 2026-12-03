import type { BillingMode } from '@/constants/billing-mode';
import * as i18n from '@/i18n/format';
import { pluralUk } from '@/i18n/plural';
import type { LedgerObject, MonthKey } from './types';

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

// Формати, що залежать від мови, — у src/i18n/format.ts і через
// `useI18n().format`. Обгортки нижче лишаються лише на час переходу (spec 018,
// T049 їх прибирає): показують українською, як до локалізації
/** @deprecated — `useI18n().format.monthName` */
export const getMonthName = (month: MonthKey) => i18n.getMonthName(month, 'uk');
/** @deprecated — `useI18n().format.monthIn` */
export const getMonthLocative = (month: MonthKey) =>
  i18n.getMonthIn(month, 'uk');
/** @deprecated — `useI18n().format.monthTitle` */
export const formatMonthTitle = (month: MonthKey) =>
  i18n.formatMonthTitle(month, 'uk');
/** @deprecated — `t.format.plural.*` */
export const pluralize = (
  count: number,
  forms: readonly [string, string, string],
) => pluralUk(count, forms);
/** @deprecated — `t.format.plural.*` */
export const pluralForms = {
  address: ['адреса', 'адреси', 'адрес'],
  day: ['день', 'дні', 'днів'],
  month: ['місяць', 'місяці', 'місяців'],
  reading: ['показник', 'показники', 'показників'],
  record: ['запис', 'записи', 'записів'],
  sum: ['суму', 'суми', 'сум'],
  service: ['послуга', 'послуги', 'послуг'],
  serviceKind: ['вид послуг', 'види послуг', 'видів послуг'],
  serviceGenitive: ['послуги', 'послуг', 'послуг'],
} as const;
/** @deprecated — `useI18n().format.number` */
export const formatNumber = (value: number) => i18n.formatNumber(value, 'uk');
/** @deprecated — `useI18n().format.money` */
export const formatMoney = (kopecks: number, withCurrency = true) =>
  i18n.formatMoney(kopecks, 'uk', withCurrency);
/** @deprecated — `useI18n().format.moneyInput` */
export const formatMoneyInput = (kopecks: number) =>
  i18n.formatMoneyInput(kopecks, 'uk');
/** @deprecated — `useI18n().format.tariff` */
export const formatTariff = (
  service: Parameters<typeof i18n.formatTariff>[0],
) => i18n.formatTariff(service, 'uk');
/** @deprecated — `t.format.billingModeShort` */
export const billingModeShortTitle: Record<BillingMode, string> =
  i18n.dictionaries.uk.format.billingModeShort;
/** @deprecated — `useI18n().format.address` */
export const formatAddress = (object: LedgerObject) =>
  i18n.formatAddress(object, 'uk');
/** @deprecated — `useI18n().format.shortAddress` */
export const formatShortAddress = (object: LedgerObject) =>
  i18n.formatShortAddress(object, 'uk');
/** @deprecated — `useI18n().format.objectSubtitle` */
export const formatObjectSubtitle = (object: LedgerObject) =>
  i18n.formatObjectSubtitle(object, 'uk');

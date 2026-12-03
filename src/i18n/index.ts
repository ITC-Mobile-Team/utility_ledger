import type { City, LedgerObject, MonthKey } from '@/services/ledger/types';
import { usePreferences } from '@/providers/preferences-provider';
import * as f from './format';
import type { AppLanguage, Separators, Translations } from './types';

export type { AppLanguage, GroupTranslations, Translations } from './types';
export { getDeviceLanguage } from './device-language';
export {
  dictionaries,
  formatMoney,
  formatDuration,
  getCityLabel,
  getCityName,
  getSeparators,
  matchesCityQuery,
} from './format';

type TariffFields = Parameters<typeof f.formatTariff>[0];

export type I18n = {
  language: AppLanguage;
  // Словник поточної мови
  t: Translations;
  separators: Separators;
  format: {
    number: (value: number) => string;
    money: (kopecks: number, withCurrency?: boolean) => string;
    moneyInput: (kopecks: number) => string;
    reading: (value: number, fractionDigits: number) => string;
    readingInput: (value: number) => string;
    monthName: (month: MonthKey) => string;
    monthIn: (month: MonthKey) => string;
    monthFor: (month: MonthKey) => string;
    monthTitle: (month: MonthKey) => string;
    duration: (minutes: number) => string;
    tariff: (service: TariffFields) => string;
    address: (object: LedgerObject) => string;
    shortAddress: (object: LedgerObject) => string;
    objectSubtitle: (object: LedgerObject) => string;
    city: (city: City) => { name: string; region: string };
    cityName: (name: string) => string;
  };
};

const create = (language: AppLanguage): I18n => ({
  language,
  t: f.dictionaries[language],
  separators: f.getSeparators(language),
  format: {
    number: (value) => f.formatNumber(value, language),
    money: (kopecks, withCurrency) =>
      f.formatMoney(kopecks, language, withCurrency),
    moneyInput: (kopecks) => f.formatMoneyInput(kopecks, language),
    reading: (value, fractionDigits) =>
      f.formatReading(value, fractionDigits, language),
    readingInput: (value) => f.formatReadingInput(value, language),
    monthName: (month) => f.getMonthName(month, language),
    monthIn: (month) => f.getMonthIn(month, language),
    monthFor: (month) => f.getMonthFor(month, language),
    monthTitle: (month) => f.formatMonthTitle(month, language),
    duration: (minutes) => f.formatDuration(minutes, language),
    tariff: (service) => f.formatTariff(service, language),
    address: (object) => f.formatAddress(object, language),
    shortAddress: (object) => f.formatShortAddress(object, language),
    objectSubtitle: (object) => f.formatObjectSubtitle(object, language),
    city: (city) => f.getCityLabel(city, language),
    cityName: (name) => f.getCityName(name, language),
  },
});

// Один обʼєкт на мову: стабільний у межах мови, новий при її зміні — так
// React Compiler перераховує тексти, щойно мова змінилась
const cache: Record<AppLanguage, I18n> = { uk: create('uk'), en: create('en') };

export const createI18n = (language: AppLanguage) => cache[language];

// Тексти й формати поточної мови. Компоненти беруть їх лише звідси, а не
// імпортом словника (docs/patterns/localization.md)
export function useI18n(): I18n {
  const { language } = usePreferences();
  return cache[language];
}

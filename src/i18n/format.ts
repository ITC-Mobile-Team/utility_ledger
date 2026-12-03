import { cities } from '@/constants/cities';
import type {
  City,
  LedgerObject,
  LedgerService,
  MonthKey,
} from '@/services/ledger/types';
import { en } from './en';
import type { AppLanguage, Separators, Translations } from './types';
import { uk } from './uk';

// Формати за мовою (docs/patterns/localization.md). Кожна функція отримує
// мову явно: React Compiler мемоізує виклики за їхніми входами, тож мова
// мусить бути входом, а не глобальним станом. Компоненти беруть ці функції
// з `useI18n().format`, де мову вже підставлено

export const dictionaries: Record<AppLanguage, Translations> = { uk, en };

const separators: Record<AppLanguage, Separators> = {
  // Українська — як до локалізації: звичайний пробіл у форматах і
  // нерозривний у символах поля суми (SC-002)
  uk: { decimal: ',', group: ' ', inputGroup: ' ' },
  en: { decimal: '.', group: ',', inputGroup: ',' },
};

export const getSeparators = (language: AppLanguage) => separators[language];

const parseMonth = (month: MonthKey) => {
  const [year = 0, monthNumber = 1] = month.split('-').map(Number);
  return { year, monthIndex: monthNumber - 1 };
};

const groupThousands = (value: string, group: string) =>
  value.replace(/\B(?=(\d{3})+(?!\d))/g, group);

// 12535 → «12 535» / «12,535»
export const formatNumber = (value: number, language: AppLanguage) => {
  const sign = value < 0 ? '−' : '';
  const digits = String(Math.abs(Math.round(value)));
  return `${sign}${groupThousands(digits, separators[language].group)}`;
};

// Копійки → «1 115,50 ₴» / «1,115.50 ₴»; «₴» після суми в обох мовах
export const formatMoney = (
  kopecks: number,
  language: AppLanguage,
  withCurrency = true,
) => {
  const { group, decimal } = separators[language];
  const sign = kopecks < 0 ? '−' : '';
  const abs = Math.abs(Math.round(kopecks));
  const hryvnias = groupThousands(String(Math.floor(abs / 100)), group);
  const cents = String(abs % 100).padStart(2, '0');
  return `${sign}${hryvnias}${decimal}${cents}${withCurrency ? ' ₴' : ''}`;
};

// 111550 → «1115,50» / «1115.50» для поля вводу — без роздільника тисяч:
// розбір (parseMoney) читає і кому, і крапку як дріб
export const formatMoneyInput = (kopecks: number, language: AppLanguage) => {
  const abs = Math.abs(Math.round(kopecks));
  const cents = String(abs % 100).padStart(2, '0');
  return `${Math.floor(abs / 100)}${separators[language].decimal}${cents}`;
};

// Показник чи споживання рівно з fractionDigits знаками: «1 234,56» / «1,234.56»
export const formatReading = (
  value: number,
  fractionDigits: number,
  language: AppLanguage,
) => {
  const { group, decimal } = separators[language];
  const sign = value < 0 ? '−' : '';
  const [whole = '0', fraction] = Math.abs(value)
    .toFixed(fractionDigits)
    .split('.');
  return `${sign}${groupThousands(whole, group)}${fraction ? `${decimal}${fraction}` : ''}`;
};

// Збережений показник у полі редагування: «123,45» / «123.45», ціле — без
// дробу; без роздільника тисяч
export const formatReadingInput = (value: number, language: AppLanguage) =>
  String(value).replace('.', separators[language].decimal);

// «Листопад» / «November»
export const getMonthName = (month: MonthKey, language: AppLanguage) =>
  dictionaries[language].format.months[parseMonth(month).monthIndex] ?? '';

// «листопаді» (для «у листопаді») / «November»
export const getMonthIn = (month: MonthKey, language: AppLanguage) =>
  dictionaries[language].format.monthsIn[parseMonth(month).monthIndex] ?? '';

// «листопад» (для «за листопад») / «November»
export const getMonthFor = (month: MonthKey, language: AppLanguage) =>
  dictionaries[language].format.monthsFor[parseMonth(month).monthIndex] ?? '';

// «Листопад 2026» / «November 2026»
export const formatMonthTitle = (month: MonthKey, language: AppLanguage) =>
  `${getMonthName(month, language)} ${parseMonth(month).year}`;

// 150 → «2 год 30 хв» / «2 h 30 min»
export const formatDuration = (minutes: number, language: AppLanguage) => {
  const { hours: h, minutes: m } = dictionaries[language].format;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} ${h}`, rest && `${rest} ${m}`]
    .filter(Boolean)
    .join(' ');
};

type TariffFields = Pick<
  LedgerService,
  | 'mode'
  | 'unit'
  | 'tariff'
  | 'zones'
  | 'nightTariff'
  | 'sewageTariff'
  | 'waterFee'
  | 'sewageFee'
>;

export const tariffSuffix = (
  mode: LedgerService['mode'],
  unit: string,
  language: AppLanguage,
) => {
  const { perMonth, perDay } = dictionaries[language].format;
  switch (mode) {
    case 'meter':
      return unit;
    case 'fixed':
    case 'invoice':
      return perMonth;
    case 'day':
      return perDay;
  }
};

// «4,32 ₴ / кВт·год»; двозонний — «☀️ 4,32 · 🌙 2,16 ₴ / кВт·год»;
// вода — «💧 46,80 · 🚽 36,91 ₴ / м³ + 36,00 ₴ / міс.»
export const formatTariff = (service: TariffFields, language: AppLanguage) => {
  const { invoiceTariff, perMonth } = dictionaries[language].format;
  if (service.mode === 'invoice') return invoiceTariff;
  const money = (kopecks: number, withCurrency = true) =>
    formatMoney(kopecks, language, withCurrency);
  const suffix = tariffSuffix(service.mode, service.unit, language);
  if (service.mode === 'meter' && service.zones === 'dayNight') {
    return `☀️ ${money(service.tariff, false)} · 🌙 ${money(service.nightTariff ?? 0)} / ${suffix}`;
  }
  if (service.mode === 'meter' && service.zones === 'water') {
    const fees = (service.waterFee ?? 0) + (service.sewageFee ?? 0);
    const rates = `💧 ${money(service.tariff, false)} · 🚽 ${money(service.sewageTariff ?? 0)} / ${suffix}`;
    return fees > 0 ? `${rates} + ${money(fees)} / ${perMonth}` : rates;
  }
  return `${money(service.tariff)} / ${suffix}`;
};

const hasAddress = (object: LedgerObject) =>
  Boolean(object.street || object.house || object.apartment);

// «вул. Соборності, буд. 24, кв. 12» / «Соборності, 24, apt 12»; без адреси —
// назва обʼєкта
export const formatAddress = (object: LedgerObject, language: AppLanguage) => {
  if (!hasAddress(object)) return object.name;
  const f = dictionaries[language].format;
  return [
    object.street && f.street(object.street),
    object.house && f.house(object.house),
    object.building && f.building(object.building),
    object.apartment && f.apartment(object.apartment),
  ]
    .filter(Boolean)
    .join(', ');
};

// Коротка форма для навбару: «вул. Соборності, 24, кв. 12»
export const formatShortAddress = (
  object: LedgerObject,
  language: AppLanguage,
) => {
  if (!hasAddress(object)) return object.name;
  const f = dictionaries[language].format;
  return [
    object.street && f.street(object.street),
    object.house,
    object.apartment && f.apartment(object.apartment),
  ]
    .filter(Boolean)
    .join(', ');
};

// Місто зі списку застосунку мовою інтерфейсу: збережене значення —
// українською (дані в акаунті не змінюються), англійською — транслітерація
// з констант; невідоме місто — як збережене (FR-004a)
export const getCityLabel = (
  city: City,
  language: AppLanguage,
): { name: string; region: string } => {
  if (language === 'uk') return { name: city.name, region: city.region };
  const known = cities.find(
    (item) => item.name === city.name && item.region === city.region,
  );
  const byName = known ?? cities.find((item) => item.name === city.name);
  return byName
    ? { name: byName.nameEn, region: byName.regionEn }
    : { name: city.name, region: city.region };
};

// «Полтава» → «Полтава» / «Poltava» — для текстів, де місто без області
export const getCityName = (name: string, language: AppLanguage) =>
  getCityLabel({ name, region: '' }, language).name;

// Пошук міста працює обома мовами
export const matchesCityQuery = (city: City, query: string) => {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return true;
  const known = cities.find((item) => item.name === city.name);
  return [city.name, city.region, known?.nameEn, known?.regionEn].some(
    (value) => value?.toLocaleLowerCase().includes(needle),
  );
};

// «м. Полтава · Квартира в Полтаві» / «Poltava · Квартира в Полтаві»
export const formatObjectSubtitle = (
  object: LedgerObject,
  language: AppLanguage,
) =>
  [
    object.city &&
      dictionaries[language].format.city(
        getCityLabel(object.city, language).name,
      ),
    hasAddress(object) && object.name,
  ]
    .filter(Boolean)
    .join(' · ');

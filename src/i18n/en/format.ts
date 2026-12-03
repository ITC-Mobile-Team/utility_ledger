import { pluralEn } from '../plural';
import type { GroupTranslations } from '../types';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const monthsShort = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const format: GroupTranslations<'format'> = {
  months,
  monthsIn: months,
  monthsFor: months,
  monthsShortDot: monthsShort,
  monthsShort,
  hours: 'h',
  minutes: 'min',
  // Назва вулиці — дані користувача: без префікса «St.», який хибний для
  // проспектів і провулків (research R10)
  street: (street: string) => street,
  house: (house: string) => house,
  building: (building: string) => `bldg ${building}`,
  apartment: (apartment: string) => `apt ${apartment}`,
  city: (name: string) => name,
  perMonth: 'mo',
  perDay: 'day',
  invoiceTariff: 'Monthly amount',
  billingModeShort: {
    meter: 'Reading',
    fixed: 'Fixed',
    day: 'By days',
    invoice: 'From bill',
  },
  plural: {
    address: (count: number) => pluralEn(count, ['address', 'addresses']),
    day: (count: number) => pluralEn(count, ['day', 'days']),
    month: (count: number) => pluralEn(count, ['month', 'months']),
    reading: (count: number) => pluralEn(count, ['reading', 'readings']),
    record: (count: number) => pluralEn(count, ['entry', 'entries']),
    sum: (count: number) => pluralEn(count, ['amount', 'amounts']),
    service: (count: number) => pluralEn(count, ['service', 'services']),
    serviceKind: (count: number) =>
      pluralEn(count, ['service type', 'service types']),
    serviceGenitive: (count: number) =>
      pluralEn(count, ['service', 'services']),
  },
};

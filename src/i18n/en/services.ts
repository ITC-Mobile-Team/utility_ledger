import type { GroupTranslations } from '../types';

export const services: GroupTranslations<'services'> = {
  list: {
    title: 'Services',
    add: 'Add service',
    emptyTitle: 'No services yet',
    emptyMessage:
      'Track by meter reading, a fixed amount or a daily rate. You set the tariff when you create it.',
    section: 'Services',
    edit: 'Edit',
    delete: 'Delete',
    deleteConfirm: (name: string) => `Delete “${name}”?`,
    deleteMessage: 'Readings and totals for this service will be deleted.',
    swipeHint: 'Swipe left on a service to edit or delete it.',
  },
  billingModes: {
    meter: {
      title: 'By meter reading',
      subtitle: 'Reading difference × tariff',
    },
    fixed: {
      title: 'Fixed amount',
      subtitle: 'Same amount every month',
    },
    day: {
      title: 'By days',
      subtitle: 'Rate × number of days',
    },
    invoice: {
      title: 'Amount from bill',
      subtitle: 'New amount each month, entered manually',
    },
  },
  iconSections: {
    energy: 'Energy',
    water: 'Water & heating',
    gas: 'Gas',
    home: 'Home',
    telecom: 'Connectivity',
  },
  iconPicker: {
    title: 'Service icon',
    subtitle: (name: string) => `${name} · how it will look in lists`,
    defaultName: 'Service',
    select: 'Choose',
  },
  form: {
    addTitle: 'Add service',
    editTitle: 'Edit service',
    subtitle: (address: string) => `For: ${address}`,
    icon: 'Service icon',
    iconHint: 'Tap to choose an emoji',
    modeSection: 'HOW TO TRACK',
    name: 'Service name',
    namePlaceholder: 'Electricity',
    unit: 'Unit',
    unitKwh: 'kWh',
    unitCubic: 'm³',
    zonesSection: 'METER TYPE',
    zones: {
      single: 'Single',
      dayNight: 'Day / Night',
      water: 'Water',
      gas: 'Gas',
    },
    initialReading: 'Initial reading',
    initialReadingSection: 'INITIAL READING',
    day: '☀️ Day',
    night: '🌙 Night',
    tariffFor: (unit: string) =>
      `TARIFF PER ${(unit || 'unit').toLocaleUpperCase('en')}`,
    dayTariff: '☀️ Day, ₴',
    nightTariff: '🌙 Night, ₴',
    dayNightHint:
      'Total = day usage × day tariff + night usage × night tariff.',
    waterTariff: '💧 Water, ₴',
    sewageTariff: '🚽 Sewage, ₴',
    feeSection: 'MONTHLY FEE',
    waterFee: '💧 Water, ₴',
    sewageFee: '🚽 Sewage, ₴',
    waterHint:
      'Total = usage × water + usage × sewage + water fee + sewage fee.',
    invoiceTitle: 'No tariff needed',
    invoiceText:
      'Each month you enter the amount from your bill — it goes into that month’s total.',
    tariffTitles: {
      meter: 'Tariff, ₴ per unit',
      fixed: 'Monthly amount, ₴',
      day: 'Daily rate, ₴',
      invoice: '',
    },
    gasPrice: (unit: string) => `Price per 1 ${unit}, ₴`,
    hintDayNight: 'Enter day and night tariffs to calculate the total',
    hintWater: 'Enter water and sewage tariffs to calculate the total',
    hintGas: 'Enter the price per 1 m³ to calculate the total',
    hintTariff: 'Enter a tariff to calculate the total',
  },
};

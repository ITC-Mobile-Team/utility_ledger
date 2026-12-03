import type { GroupTranslations } from '../types';

export const month: GroupTranslations<'month'> = {
  nav: {
    bill: 'Bill',
    services: 'Services',
  },
  changeMonth: 'Change month',
  emptyTitle: 'Nothing to enter',
  emptyMessage:
    'No services for this month. Add a service to enter readings and see the amount due.',
  addService: 'Add service',
  totalFor: (month: string) => `Due for ${month}`,
  allEntered: 'All entered',
  missing: (list: string) => `Still to enter: ${list}`,
  and: 'and',
  daysFor: (count: number, services: string) => `days for ${count} ${services}`,
  sections: {
    meters: 'Readings',
    invoices: 'Bills',
    byDays: 'By days',
    fixed: 'Automatic',
  },
  lastMonth: (value: string) => `Last month ${value}`,
  previous: (value: string) => `Previous: ${value}`,
  invoiceSubtitle: 'Bill amount',
  fixedSubtitle: 'Fixed amount',
  dayRate: (rate: string) => `Rate ${rate} / day`,
  wholeMonth: (days: string) => `Whole month · ${days}`,
  daysOf: (days: number, total: string) => `${days} of ${total}`,
  resetHint: 'Made a mistake? Swipe left on a service to reset its value.',
  reset: 'Reset',
  resetDone: (name: string) => `“${name}” reset`,
  enter: 'Enter',
  resetTitle: (name: string) => `Reset “${name}”?`,
  resetMessage: (month: string) =>
    `The value entered for ${month} will be deleted and the service will show “Enter” again. Its rate and settings won’t change.`,
  daysSheet: {
    rate: (rate: string, days: string) =>
      `Rate ${rate} / day · ${days} in month`,
    whole: 'All',
    resetValue: 'Reset value',
    addDay: 'Add a day',
    removeDay: 'Remove a day',
  },
  picker: {
    title: 'Choose a month',
    added: 'Already added',
    previousYear: 'Previous year',
    nextYear: 'Next year',
  },
};

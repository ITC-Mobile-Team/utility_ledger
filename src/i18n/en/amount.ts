import type { GroupTranslations } from '../types';

export const amount: GroupTranslations<'amount'> = {
  subtitle: (month: string) => `${month} · bill amount`,
  useLast: (label: string, value: string) => `Use amount: ${label}, ${value}`,
  inputLabel: 'Bill amount, hryvnias',
  saveChanges: 'Save changes',
  save: 'Save amount',
  reset: 'Reset amount',
  resetTitle: (month: string) => `Reset the amount for ${month}?`,
  resetMessage:
    'The service will show “Enter” again and the month’s bill will be recalculated.',
  resetAction: 'Reset',
  lastMonth: 'Last month',
  diffLastMonth: 'vs last month',
  sameLastMonth: 'Same as last month',
  diffMonth: (month: string) => `vs ${month}`,
  sameMonth: (month: string) => `Same as in ${month}`,
  hintEmpty: (month: string) => `Enter the amount from the ${month} bill`,
  hintZero: (month: string) => `No payment for ${month}`,
  hintAmount: (month: string) => `Amount from the ${month} bill`,
};

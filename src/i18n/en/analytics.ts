import type { GroupTranslations } from '../types';

export const analytics: GroupTranslations<'analytics'> = {
  title: 'Analytics',
  from: 'From',
  to: 'To',
  startDate: 'Start date',
  endDate: 'End date',
  dateLabel: (edge: string, date: string) => `${edge}, ${date}`,
  tabs: {
    services: 'Services',
    months: 'Months',
  },
  emptyTitle: 'Your spending will appear here',
  emptyMessage:
    'Add an address and enter readings to see how much you pay each month.',
  noRecords: 'No entries for this period yet',
  detailsTitle: (amount: string) => `Spending ${amount}`,
  chooseAddress: (title: string) => `Choose address, current: ${title}`,
  addressTitle: 'Address',
  expensesFor: (from: string, to: string) => `Spending for ${from} – ${to}`,
  allAddresses: 'All addresses',
  weekdays: ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'],
  period: 'Period',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  expenses: 'Spending',
  expensesHint: 'Opens spending details',
  average: (amount: string) => `On average ${amount} per month`,
  services: 'Services',
  filledMonths: 'Months filled',
  barsPeak: (range: string, month: string) =>
    `Spending by month, ${range}: highest in ${month}`,
  barsEmpty: (range: string) => `Spending by month, ${range}: no entries`,
  last12Months: 'Last 12 months',
  shareOfPeriod: (share: number) => `${share}% of period`,
};

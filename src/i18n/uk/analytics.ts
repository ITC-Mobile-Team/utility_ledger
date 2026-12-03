// Вкладка «Аналітика»: головний екран, деталі, шторки адреси й дати
export const analytics = {
  title: 'Аналітика',
  from: 'Від',
  to: 'До',
  startDate: 'Початкова дата',
  endDate: 'Кінцева дата',
  // «Початкова дата, 1 бер 2026» — підпис доступності кнопки періоду
  dateLabel: (edge: string, date: string) => `${edge}, ${date}`,
  tabs: {
    services: 'Послуги',
    months: 'Місяці',
  },
  emptyTitle: 'Тут будуть витрати',
  emptyMessage:
    'Додайте адресу й внесіть показники — і тут зʼявиться, скільки ви платите щомісяця.',
  noRecords: 'За цей період ще немає записів',
  detailsTitle: (amount: string) => `Витрати ${amount}`,
  chooseAddress: (title: string) => `Обрати адресу, зараз: ${title}`,
  addressTitle: 'Адреса',
  expensesFor: (from: string, to: string) => `Витрати за ${from} – ${to}`,
  allAddresses: 'Усі адреси',
  weekdays: ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'НД'],
  period: 'Період',
  previousMonth: 'Попередній місяць',
  nextMonth: 'Наступний місяць',
  expenses: 'Витрати',
  expensesHint: 'Відкриває деталі витрат',
  average: (amount: string) => `У середньому ${amount} на місяць`,
  services: 'Послуги',
  filledMonths: 'Місяців заповнено',
  // Підпис доступності графіка; month — місяць у місцевому відмінку
  barsPeak: (range: string, month: string) =>
    `Витрати по місяцях, ${range}: найбільше в ${month}`,
  barsEmpty: (range: string) => `Витрати по місяцях, ${range}: записів немає`,
  last12Months: 'Останні 12 місяців',
  shareOfPeriod: (share: number) => `${share}% від періоду`,
} as const;

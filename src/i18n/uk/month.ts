// Екран місяця, шторка днів, шторка вибору місяця, підтвердження скидання
export const month = {
  nav: {
    bill: 'Розрахунок',
    services: 'Послуги обʼєкта',
  },
  changeMonth: 'Змінити місяць',
  emptyTitle: 'Нічого вносити',
  emptyMessage:
    'За цей місяць немає послуг. Додайте послугу обʼєкта, щоб вносити показники й бачити суму до сплати.',
  addService: 'Додати послугу',
  // month — «листопад» (format.monthFor)
  totalFor: (month: string) => `До сплати за ${month}`,
  allEntered: 'Усе внесено',
  // list — «1 показник, 2 суми і дні для 1 послуги»
  missing: (list: string) => `Залишилось внести ${list}`,
  and: 'і',
  daysFor: (count: number, services: string) => `дні для ${count} ${services}`,
  sections: {
    meters: 'Показники',
    invoices: 'Рахунки',
    byDays: 'За днями',
    fixed: 'Автоматично',
  },
  lastMonth: (value: string) => `Минулого місяця ${value}`,
  previous: (value: string) => `Попередній: ${value}`,
  invoiceSubtitle: 'Сума з рахунку',
  fixedSubtitle: 'Фіксована сума',
  dayRate: (rate: string) => `Ставка ${rate} / день`,
  wholeMonth: (days: string) => `Весь місяць · ${days}`,
  daysOf: (days: number, total: string) => `${days} з ${total}`,
  resetHint:
    'Помилились? Проведіть ліворуч по послузі, щоб скинути внесене значення.',
  reset: 'Скинути',
  resetDone: (name: string) => `«${name}» скинуто`,
  enter: 'Внести',
  resetTitle: (name: string) => `Скинути «${name}»?`,
  // month — «листопад» (format.monthFor)
  resetMessage: (month: string) =>
    `Внесене значення за ${month} буде видалено, а послуга знову стане «Внести». Тариф і налаштування послуги не зміняться.`,
  daysSheet: {
    // days — «30 днів»
    rate: (rate: string, days: string) =>
      `Ставка ${rate} / день · у місяці ${days}`,
    whole: 'Весь',
    resetValue: 'Скинути значення',
    addDay: 'Додати день',
    removeDay: 'Відняти день',
  },
  picker: {
    title: 'Оберіть місяць',
    added: 'Вже додано',
    previousYear: 'Попередній рік',
    nextYear: 'Наступний рік',
  },
} as const;

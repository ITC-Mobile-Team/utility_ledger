// Розрахунок (чек) місяця
export const bill = {
  title: 'Розрахунок',
  meterNotEntered: 'Показник ще не внесено',
  dayPrevious: '☀️ День, попередній',
  previousReading: 'Попередній показник',
  nightPrevious: '🌙 Ніч, попередній',
  tariff: 'Тариф',
  // value — «125,50 кВт·год»
  dayNightSubtitle: (value: string) => `${value} · день / ніч`,
  day: '☀️ День',
  night: '🌙 Ніч',
  waterSubtitle: (value: string) => `${value} · вода і стоки`,
  readings: 'Показники',
  water: (value: string) => `Вода · ${value}`,
  sewage: (value: string) => `Стоки · ${value}`,
  fees: 'Абонплата',
  consumed: (value: string) => `${value} спожито`,
  fixed: 'Фіксована сума',
  monthly: 'Щомісяця',
  daysNotEntered: 'Дні ще не внесено',
  // month — «листопад» (format.monthFor)
  daysNotEnteredFor: (month: string) =>
    `Кількість днів за ${month} ще не внесено`,
  amountNotEntered: 'Суму ще не внесено',
  invoice: 'Сума з рахунку',
  amountNotEnteredFor: (month: string) => `Суму за ${month} ще не внесено`,
  enteredFor: (month: string) => `Внесено вручну за ${month}`,
  meterGroup: 'За лічильниками',
  monthlyGroup: 'Щомісячні платежі',
  // services — «5 послуг»
  summary: (services: string) => `до сплати · ${services}`,
  summaryPartial: (calculated: number, services: string) =>
    `до сплати · розраховано ${calculated} з ${services}`,
  emptyTitle: 'Ще нічого рахувати',
  emptyMessage: (month: string) =>
    `Додайте послуги обʼєкта з тарифами та внесіть показники за ${month} — тут зʼявиться чек.`,
  total: 'Разом',
  help: 'Торкніться послуги, щоб побачити показники й тариф. Це розрахунок, а не підтвердження оплати.',
  save: 'Зберегти розрахунок',
  addService: '+  Додати послугу',
} as const;

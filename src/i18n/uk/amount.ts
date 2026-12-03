// Введення суми з рахунку
export const amount = {
  // month — «Листопад 2026»
  subtitle: (month: string) => `${month} · сума з рахунку`,
  useLast: (label: string, value: string) =>
    `Підставити суму: ${label}, ${value}`,
  inputLabel: 'Сума з рахунку, гривень',
  saveChanges: 'Зберегти зміни',
  save: 'Зберегти суму',
  reset: 'Скинути суму',
  // month — «листопад» (format.monthFor)
  resetTitle: (month: string) => `Скинути суму за ${month}?`,
  resetMessage:
    'Послуга знову стане «Внести», а розрахунок місяця перерахується.',
  resetAction: 'Скинути',
  lastMonth: 'Минулого місяця',
  diffLastMonth: 'до минулого місяця',
  sameLastMonth: 'Як минулого місяця',
  // month — «серпень» / «серпень 2025» (format.monthFor)
  diffMonth: (month: string) => `до суми за ${month}`,
  // month — «серпні» / «серпні 2025» (format.monthIn)
  sameMonth: (month: string) => `Як у ${month}`,
  hintEmpty: (month: string) => `Введіть суму з платіжки за ${month}`,
  hintZero: (month: string) => `Без платежу за ${month}`,
  hintAmount: (month: string) => `Сума з платіжки за ${month}`,
} as const;

// Введення показника лічильника
export const reading = {
  addTitle: 'Додати показник',
  editTitle: 'Змінити показник',
  serviceSubtitle: (tariff: string) => `Показник · тариф ${tariff}`,
  entered: 'Внесено',
  day: '☀️ ДЕНЬ',
  night: '🌙 НІЧ',
  meter: 'ПОКАЗНИК ЛІЧИЛЬНИКА',
  editNote: 'Розрахунок місяця оновиться з новим значенням.',
  addNote: 'Запис збережеться лише для цієї послуги та місяця.',
  saveChanges: 'Зберегти зміни',
  save: 'Записати показник',
  reset: 'Скинути показник',
  // Формати барабана мають 8 або 9 клітинок — форма «цифр» одна
  hintEmpty: (length: number) =>
    `Введіть ${length} цифр зліва направо, як на лічильнику`,
  hintTooSmall: 'Менше за попередній показник — перевірте цифри',
  hintComplete: (length: number) => `Усі ${length} цифр введено`,
  hintDigit: (index: number, length: number) => `Цифра ${index} з ${length}`,
  lessThanPrevious: 'Менше попереднього',
  previous: 'Попередній',
  consumed: 'Спожито',
} as const;

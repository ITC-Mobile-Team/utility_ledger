// Обʼєкти: список, архів, картка, форма адреси, вибір міста, екран обʼєкта
export const objects = {
  list: {
    title: 'Обʼєкти',
    empty: 'Ще немає жодної адреси',
    // «2 адреси · листопад 2026»
    subtitle: (count: number, word: string, monthTitle: string) =>
      `${count} ${word} · ${monthTitle.toLocaleLowerCase('uk')}`,
    add: 'Додати адресу',
    archive: 'Архів',
    emptyTitle: 'Додайте першу адресу',
    emptyMessage:
      'Квартира, будинок чи офіс — після цього можна додати послуги та вносити показники щомісяця.',
    section: 'Ваші адреси',
  },
  archive: {
    title: 'Архів',
    emptyTitle: 'Архів порожній',
    emptyMessage:
      'Архівуйте адресу в її деталях, щоб прибрати зі списку, не втрачаючи історії.',
    includeInAnalytics: 'Враховувати в аналітиці',
  },
  card: {
    // «Внести показники за листопад»
    enterReadings: (month: string) => `Внести показники за ${month}`,
    filled: (month: string) => `${month} заповнено`,
  },
  form: {
    addTitle: 'Додати нову адресу',
    editTitle: 'Редагувати адресу',
    addSubtitle: 'Щоб вести комунальні платежі для ще одного обʼєкта.',
    editSubtitle: 'Змініть назву або адресу обʼєкта.',
    name: 'Назва *',
    namePlaceholder: 'Квартира в Полтаві',
    nameHint: 'Так обʼєкт називатиметься у списку та аналітиці.',
    addressSection: 'АДРЕСА · НЕОБОВʼЯЗКОВО',
    city: 'Населений пункт',
    cityEmpty: 'Не вказано',
    street: 'Вулиця',
    streetPlaceholder: 'Наприклад, Соборності',
    house: 'Будинок',
    apartment: 'Квартира',
    building: 'Корпус',
    addressHint: 'Адресу можна заповнити пізніше — обовʼязкова лише назва.',
  },
  added: {
    title: 'Адресу додано',
    message:
      'Журнал комунальних послуг для нової адреси готовий. Додайте послуги, щоб почати вести облік.',
  },
  cityPicker: {
    title: 'Населений пункт',
    subtitle: 'Можна пропустити й додати пізніше',
    search: 'Пошук міста',
    notFound: 'Нічого не знайдено',
  },
  object: {
    addMonth: 'Додати місяць',
    addService: 'Додати послугу',
    services: 'Послуги',
    edit: 'Редагувати',
    archive: 'Архівувати',
    restore: 'Повернути з архіву',
    delete: 'Видалити',
    deleteConfirm: 'Видалити адресу?',
    deleteMessage:
      'Усі послуги, показники та розрахунки цієї адреси буде видалено назавжди.',
    archiveConfirm: 'Архівувати адресу?',
    archiveMessage:
      'Адреса зникне зі списку, а вся історія збережеться в архіві.',
    deleteMonthConfirm: (month: string) => `Видалити «${month}»?`,
    deleteMonthMessage: 'Показники та розрахунки за цей місяць буде видалено.',
    archivedEmptyTitle: 'Місяців немає',
    archivedEmptyMessage:
      'Адреса в архіві. Поверніть її з архіву, щоб додати місяці й послуги.',
    emptyTitle: 'Ще немає місяців',
    emptyNoServicesMessage:
      'Додайте послугу — світло, воду чи інтернет, — щоб вносити показники й рахувати суму. Місяць можна додати й одразу.',
    emptyMessage: 'Додайте місяць, щоб вносити показники й рахувати суму.',
    pickMonth: 'Оберіть місяць',
    monthNew: 'Новий',
    monthNeedsReadings: 'Потрібно внести показники',
    monthFilled: 'Заповнено',
  },
} as const;

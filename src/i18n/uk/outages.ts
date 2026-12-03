import { pluralUk } from '../plural';

// Вкладка «Світло» й налаштування графіка. Назви постачальників і їхні
// повідомлення — дані, не перекладаються
export const outages = {
  title: 'Відсутність світла',
  subtitle: 'Графік погодинних відключень',
  citySubtitle: (city: string) => `${city} · графік погодинних відключень`,
  settingsButton: 'Налаштування графіка',
  // Частини підзаголовка після назви постачальника
  updating: 'оновлюємо…',
  updatedAt: (time: string) => `оновлено о ${time}`,
  checkedAt: (time: string) => `перевірено о ${time}`,
  noProviderTitle: 'Постачальник для вашого міста поки що не доданий',
  noProviderMessage:
    'Графік зʼявиться тут автоматично, щойно ми підключимо обленерго вашого міста.',
  changeCity: 'Змінити місто',
  chooseQueueTitle: 'Оберіть свою чергу',
  chooseQueueMessage:
    'Вкажіть місто й одну або кілька черг — і тут буде видно, коли світло є, а коли вимкнення.',
  chooseQueue: 'Обрати чергу',
  howToFindQueue: 'Як дізнатися свою чергу?',
  today: 'Сьогодні',
  tomorrow: 'Завтра',
  todayWithDate: (date: string) => `Сьогодні, ${date}`,
  tomorrowWithDate: (date: string) => `Завтра, ${date}`,
  loadFailedTitle: 'Не вдалося завантажити графік',
  loadFailedMessage: 'Перевірте інтернет і спробуйте ще раз.',
  retry: 'Спробувати ще раз',
  notPublishedToday: 'Графік на сьогодні не опубліковано',
  notPublishedTomorrow: 'Графік на завтра ще не опубліковано',
  notPublishedMessage: (provider: string) =>
    `Щойно ${provider} його оприлюднить, він зʼявиться тут — для всіх ваших черг.`,
  offFor: (duration: string) => `Без світла ${duration}`,
  noOutages: 'Без вимкнень',
  outagesSection: 'Вимкнення',
  staleNote:
    'Не вдалося оновити графік — показано збережений. Потягніть униз, щоб спробувати ще раз.',
  scheduleNote: (provider: string, queue: string) =>
    `Графік ${provider} для черги ${queue}. Можливі аварійні вимкнення поза графіком.`,
  // Картка «що зараз»
  powerOn: 'Світло є',
  powerOff: 'Світла немає',
  onBetween: (from: string, to: string) => `Увімкнуть між ${from} і ${to}`,
  onAt: (time: string) => `Увімкнуть о ${time}`,
  inDuration: (duration: string) => `через ${duration}`,
  switchingTitle: 'Можливе увімкнення',
  switchingSubtitle: (time: string) =>
    `Перемикання до ${time} — світло можуть дати будь-якої миті`,
  noUpcoming: 'Найближчих вимкнень немає',
  offIn: (time: string, duration: string) =>
    `До ${time} · вимкнення через ${duration}`,
  nextTomorrow: (time: string) => `Наступне вимкнення завтра о ${time}`,
  // Смуга доби й список вимкнень
  legendOff: 'Вимкнення',
  legendSwitch: 'Перемикання',
  durationOff: (duration: string) => `${duration} без світла`,
  switchUntil: (time: string) => `перемикання до ${time}`,
  now: 'Зараз',
  past: 'Минуло',
  // Скелетон
  loadingSchedule: 'Завантажуємо графік',
  loadingData: 'Завантажуємо дані',
  loadingProvider: (provider: string) => `Завантажуємо графік ${provider}…`,
  loadingDataEllipsis: 'Завантажуємо дані…',
  queues: 'Черги',
  queue: (id: string) => `Черга ${id}`,
  // Налаштування
  settingsTitle: 'Налаштування',
  citySection: 'Місто',
  notSpecified: 'Не вказано',
  providerMissing: 'Постачальник ще не доданий',
  dataSource: (name: string) =>
    `Дані: ${name}, не офіційне джерело — звіряйте з сайтом обленерго`,
  noProviderNotice: (city: string) =>
    `Ми вже працюємо над цим. Щойно графік для міста ${city} зʼявиться, вкладка «Світло» покаже його автоматично.`,
  myQueues: 'Мої черги',
  queuesPicked: (count: number) =>
    `Обрано ${count} ${pluralUk(count, ['черга', 'черги', 'черг'])}`,
  nothingPicked: 'Нічого не обрано',
  dontKnowQueue: 'Не знаєте свою чергу?',
  checkAddress: (provider: string) => `Перевірте адресу на сайті ${provider}`,
  queueNames: 'Назви черг',
  queueNamesHint:
    'Назва зʼявиться поруч із номером черги на вкладці «Світло» — наприклад «Дім» чи «Офіс».',
  addName: 'Додати назву',
  queueNameLabel: (id: string) => `Назва черги ${id}`,
  notificationsSection: 'Сповіщення',
  notifyBefore: 'Попереджати перед вимкненням',
  notifyForQueues: 'Для яких черг',
  notifyQueuesLabel: 'Черги для сповіщень',
  notifyQueueLabel: (id: string) => `Сповіщення для черги ${id}`,
  pickAtLeastOne: 'Оберіть хоча б одну чергу',
  notifyAll: 'Для всіх обраних черг',
  notifySome: (count: number, total: number) => `Для ${count} з ${total} черг`,
  leadBefore: (duration: string) => `За ${duration}`,
  notifyHint:
    'Нагадування ставляться за останнім завантаженим графіком — щоб вони не відставали від змін, час від часу відкривайте вкладку «Світло».',
  chooseCity: 'Оберіть місто',
  startQueue: 'Стартова черга',
  startQueueHint: 'Відкривається першою після запуску',
  startQueueLabel: (queue: string) => `Стартова черга, ${queue}`,
  // Шторка вибору міста
  cityTitle: 'Ваше місто',
  available: 'Доступно',
  comingSoon: 'Незабаром',
  // Чому «Світло» не показує графік (профіль)
  setup: {
    noCity: 'Місто й черги не налаштовані',
    noProvider: 'Постачальник для вашого міста ще не доданий',
    noQueues: 'Черги не вибрані',
  },
} as const;

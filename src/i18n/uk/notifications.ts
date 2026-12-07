// Локальні сповіщення перед вимкненням світла й діалог про вимкнений дозвіл
export const notifications = {
  // Назва каналу Android (CHANNEL_ID той самий для обох мов)
  channelName: 'Відключення світла',
  title: (lead: string) => `Через ${lead} вимкнення світла`,
  queueNamed: (name: string, id: string) => `${name} · черга ${id}`,
  queue: (id: string) => `Черга ${id}`,
  body: (queue: string, from: string, to: string) =>
    `${queue}: ${from} – ${to}`,
  permissionTitle: 'Сповіщення вимкнені',
  permissionMessage:
    'Дозвольте сповіщення для застосунку в Параметрах, щоб отримувати попередження про вимкнення.',
  openSettings: 'Параметри',
  // Android 12+: без дозволу «Будильники й нагадування» система може
  // відкласти нагадування до години
  exactAlarmTitle: 'Нагадування вчасно',
  exactAlarmMessage:
    'Щоб попередження приходило саме за обраний час до вимкнення, дозвольте застосунку «Будильники й нагадування». Без цього Android може затримати його до години.',
  exactAlarmLater: 'Не зараз',
  exactAlarmAllow: 'Дозволити',
} as const;

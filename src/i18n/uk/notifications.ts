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
} as const;

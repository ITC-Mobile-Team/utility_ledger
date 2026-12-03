export const language = {
  title: 'Мова',
  subtitle: 'Мова інтерфейсу',
  system: 'Як у системі',
  // Підпис під «Як у системі»: яка мова зараз у системі
  systemHint: (name: string) => `Зараз — ${name}`,
} as const;

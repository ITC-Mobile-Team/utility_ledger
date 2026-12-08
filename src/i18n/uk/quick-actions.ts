// Меню іконки застосунку й рядок профілю (docs/patterns/quick-actions.md).
// Заголовки «Розрахунок», «Світло», «Аналітика» беруться з bill.title і tabs
export const quickActions = {
  // Підзаголовок дії адреси (лише iOS)
  objectSubtitle: 'Внести дані',
  // Підзаголовок дії розрахунку (лише iOS): «Дім · грудень»;
  // month — format.monthFor
  billSubtitle: (address: string, month: string) => `${address} · ${month}`,
  // Заголовок дії розрахунку на Android, де підзаголовка немає
  billWithAddress: (address: string) => `Розрахунок · ${address}`,
  profileRow: 'Адреса для швидких дій',
  lastAdded: 'Остання додана',
  // Підпис доступності рядка: «Адреса для швидких дій, Остання додана»
  a11y: (value: string) => `Адреса для швидких дій, ${value}`,
} as const;

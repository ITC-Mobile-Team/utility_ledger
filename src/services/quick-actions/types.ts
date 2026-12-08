// Дії меню іконки застосунку (docs/patterns/quick-actions.md)
export type QuickActionId = 'object' | 'bill' | 'outages' | 'analytics';

// Дія, яку вибрав користувач: id і параметри переходу
export type QuickActionPayload = {
  id: QuickActionId;
  params: Record<string, string>;
};

// Пункт меню іконки: subtitle показує лише iOS
export type QuickActionItem = QuickActionPayload & {
  title: string;
  subtitle?: string;
};

export const QUICK_ACTION_IDS: readonly QuickActionId[] = [
  'object',
  'bill',
  'outages',
  'analytics',
];

export const isQuickActionId = (value: unknown): value is QuickActionId =>
  typeof value === 'string' &&
  (QUICK_ACTION_IDS as readonly string[]).includes(value);

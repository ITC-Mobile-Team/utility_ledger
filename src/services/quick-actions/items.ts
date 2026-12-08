import type { I18n } from '@/i18n';
import { Platform } from 'react-native';
import type { QuickActionTarget } from './target';
import type { QuickActionItem } from './types';

export type QuickActionItemsInput = {
  i18n: I18n;
  // Ввійшов і пройшов онбординг: лише тоді є дії адреси й розрахунку
  isAvailable: boolean;
  target: QuickActionTarget | null;
  // Стартова черга графіка (getInitialQueue); undefined — черги не обрано
  startQueue?: string;
};

// Меню іконки в порядку адреса → розрахунок → світло → аналітика; недоступні
// дії пропускаються (FR-002)
export function buildQuickActionItems({
  i18n,
  isAvailable,
  target,
  startQueue,
}: QuickActionItemsInput): QuickActionItem[] {
  const { t, format } = i18n;
  const items: QuickActionItem[] = [];

  if (isAvailable && target) {
    const { object, lastMonth } = target;
    // Назва адреси — дані користувача, не перекладається
    items.push({
      id: 'object',
      title: object.name,
      subtitle: t.quickActions.objectSubtitle,
      params: { objectId: object.id },
    });
    if (lastMonth) {
      items.push({
        id: 'bill',
        // На Android підзаголовка немає, тож адреса — у заголовку (FR-006)
        title:
          Platform.OS === 'android'
            ? t.quickActions.billWithAddress(object.name)
            : t.bill.title,
        subtitle: t.quickActions.billSubtitle(
          object.name,
          format.monthFor(lastMonth),
        ),
        params: { objectId: object.id, month: lastMonth },
      });
    }
  }

  items.push({
    id: 'outages',
    title: t.tabs.outages,
    subtitle: startQueue ? t.outages.queue(startQueue) : undefined,
    params: {},
  });
  items.push({ id: 'analytics', title: t.tabs.analytics, params: {} });

  return items;
}

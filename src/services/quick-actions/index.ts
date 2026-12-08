import * as QuickActions from 'expo-quick-actions';
import { Platform } from 'react-native';
import {
  isQuickActionId,
  type QuickActionId,
  type QuickActionItem,
  type QuickActionPayload,
} from './types';

export * from './types';
export * from './items';
export * from './pending';
export * from './target';

// iOS — SF Symbols тих самих розділів, що в таб-барі; Android — адаптивні
// іконки з плагіна expo-quick-actions в app.json (androidIcons)
const icons: Record<QuickActionId, string> = Platform.select({
  ios: {
    object: 'symbol:building',
    bill: 'symbol:doc.text',
    outages: 'symbol:lightbulb',
    analytics: 'symbol:chart.xyaxis.line',
  },
  default: {
    object: 'qa_object',
    bill: 'qa_bill',
    outages: 'qa_outages',
    analytics: 'qa_analytics',
  },
});

const toPayload = (
  action: QuickActions.Action | undefined | null,
): QuickActionPayload | null => {
  if (!action || !isQuickActionId(action.id)) return null;
  const params: Record<string, string> = {};
  Object.entries(action.params ?? {}).forEach(([key, value]) => {
    if (typeof value === 'string') params[key] = value;
  });
  return { id: action.id, params };
};

export function setQuickActionItems(items: QuickActionItem[]) {
  QuickActions.setItems(
    items.map((item) => ({
      id: item.id,
      title: item.title,
      // Android підзаголовка не показує
      subtitle: Platform.OS === 'ios' ? (item.subtitle ?? null) : null,
      icon: icons[item.id],
      params: item.params,
    })),
  ).catch(() => {});
}

// Дія, якою застосунок запустили з закритого стану
export function getInitialQuickAction(): QuickActionPayload | null {
  return toPayload(QuickActions.initial);
}

// Дії, вибрані, поки застосунок уже запущений (з фону)
export function addQuickActionListener(
  listener: (action: QuickActionPayload) => void,
): () => void {
  const subscription = QuickActions.addListener((action) => {
    const payload = toPayload(action);
    if (payload) listener(payload);
  });
  return () => subscription.remove();
}

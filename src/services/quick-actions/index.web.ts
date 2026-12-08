import type { QuickActionItem, QuickActionPayload } from './types';

export * from './types';
export * from './items';
export * from './pending';
export * from './target';

// У вебі меню іконки немає
export function setQuickActionItems(_items: QuickActionItem[]) {}

export function getInitialQuickAction(): QuickActionPayload | null {
  return null;
}

export function addQuickActionListener(
  _listener: (action: QuickActionPayload) => void,
): () => void {
  return () => {};
}

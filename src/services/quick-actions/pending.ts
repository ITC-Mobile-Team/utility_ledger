import type { QuickActionPayload } from './types';

// Дія, яка чекає переходу: її кладе useQuickActionCapture (корінь, лише коли
// таби доступні), а забирає useQuickActionNavigation у табах. Рівень модуля:
// дія холодного запуску приходить до монтування табів
let pending: QuickActionPayload | null = null;
const listeners = new Set<() => void>();

// Нова дія замінює незабрану
export function setPendingQuickAction(action: QuickActionPayload) {
  pending = action;
  listeners.forEach((listener) => listener());
}

export function takePendingQuickAction(): QuickActionPayload | null {
  const action = pending;
  pending = null;
  return action;
}

export function hasPendingQuickAction() {
  return pending !== null;
}

export function subscribePendingQuickAction(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

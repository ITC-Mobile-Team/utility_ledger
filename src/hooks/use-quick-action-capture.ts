import { useAuth } from '@/providers/auth-provider';
import { useOnboarding } from '@/providers/onboarding-provider';
import {
  addQuickActionListener,
  getInitialQuickAction,
  setPendingQuickAction,
} from '@/services/quick-actions';
import { useEffect } from 'react';

// Дію холодного запуску читаємо один раз за процес
let initialHandled = false;

// Ловить дії меню іконки: з холодного запуску й з фону. Перехід можливий лише
// в таби, тож без входу чи онбордингу дія відкидається — застосунок
// відкривається звичайним потоком (FR-012). Сам перехід робить
// useQuickActionNavigation у табах
export function useQuickActionCapture() {
  const { isSignedIn } = useAuth();
  const { hasSeenOnboarding } = useOnboarding();
  const isAvailable = isSignedIn && hasSeenOnboarding;

  useEffect(() => {
    if (!initialHandled) {
      initialHandled = true;
      const initial = getInitialQuickAction();
      if (initial && isAvailable) setPendingQuickAction(initial);
    }
    return addQuickActionListener((action) => {
      if (isAvailable) setPendingQuickAction(action);
    });
  }, [isAvailable]);
}

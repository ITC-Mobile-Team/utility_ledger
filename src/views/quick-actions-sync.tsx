import { useI18n } from '@/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useLedgerState } from '@/providers/ledger-provider';
import { useOnboarding } from '@/providers/onboarding-provider';
import { useOutageSettings } from '@/providers/outage-provider';
import { useProfile } from '@/providers/profile-provider';
import { getInitialQueue } from '@/services/outages';
import {
  buildQuickActionItems,
  type QuickActionItem,
  resolveQuickActionTarget,
  setQuickActionItems,
} from '@/services/quick-actions';
import { useEffect } from 'react';

// Тримає меню іконки застосунку в актуальному стані: адреса з профілю, місяці,
// стартова черга, вхід і мова (FR-011). Нативний виклик — лише коли набір
// змінився
export function QuickActionsSync() {
  const i18n = useI18n();
  const { isSignedIn } = useAuth();
  const { hasSeenOnboarding } = useOnboarding();
  const state = useLedgerState();
  const profile = useProfile();
  const outageSettings = useOutageSettings();

  const isAvailable = isSignedIn && hasSeenOnboarding;
  const items = buildQuickActionItems({
    i18n,
    isAvailable,
    target: isAvailable
      ? resolveQuickActionTarget(state, profile?.quickActionObjectId ?? null)
      : null,
    startQueue: isSignedIn ? getInitialQueue(outageSettings) : undefined,
  });
  const key = JSON.stringify(items);

  useEffect(() => {
    setQuickActionItems(JSON.parse(key) as QuickActionItem[]);
  }, [key]);

  return null;
}

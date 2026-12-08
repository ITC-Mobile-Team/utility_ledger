import { useAccountDataStatus } from '@/providers/account-data-provider';
import { useLedgerState } from '@/providers/ledger-provider';
import {
  getActiveObjects,
  getObjectMonths,
  type LedgerState,
  type MonthKey,
} from '@/services/ledger';
import {
  type QuickActionPayload,
  subscribePendingQuickAction,
  takePendingQuickAction,
} from '@/services/quick-actions';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

const isActiveObject = (state: LedgerState, objectId: string | undefined) =>
  Boolean(objectId) &&
  getActiveObjects(state).some((object) => object.id === objectId);

function navigate(
  router: ReturnType<typeof useRouter>,
  state: LedgerState,
  { id, params }: QuickActionPayload,
) {
  switch (id) {
    case 'object': {
      const { objectId } = params;
      if (!objectId || !isActiveObject(state, objectId)) {
        router.navigate('/');
        return;
      }
      // Під екраном адреси — список (anchor у (objects)/_layout.tsx);
      // navigate не дублює вже відкритий екран
      router.navigate({ pathname: '/[objectId]', params: { objectId } });
      return;
    }
    case 'bill': {
      const { objectId } = params;
      if (!objectId || !isActiveObject(state, objectId)) {
        router.navigate('/');
        return;
      }
      const month = params.month as MonthKey | undefined;
      if (!month || !getObjectMonths(state, objectId).includes(month)) {
        router.navigate({ pathname: '/[objectId]', params: { objectId } });
        return;
      }
      // Історія «Назад»: розрахунок → місяць → адреса → список
      router.dismissTo('/');
      router.push({ pathname: '/[objectId]', params: { objectId } });
      router.push({
        pathname: '/[objectId]/[month]',
        params: { objectId, month },
      });
      router.push({
        pathname: '/[objectId]/[month]/bill',
        params: { objectId, month },
      });
      return;
    }
    case 'outages':
      // `at` змінюється з кожною дією, тож вкладка перевибирає стартову
      // чергу, навіть коли вже відкрита
      router.navigate({
        pathname: '/(tabs)/(outages)',
        params: { at: String(Date.now()) },
      });
      return;
    case 'analytics':
      router.navigate('/(tabs)/analytics');
  }
}

// Перехід за дією меню іконки (docs/patterns/quick-actions.md). Викликати в
// табах після useOpenStartTab: та ще бачить дію в черзі й не відкриває
// стартову вкладку. Перехід — коли дані акаунта завантажено, щоб адреса
// вже була в списку
export function useQuickActionNavigation() {
  const router = useRouter();
  const state = useLedgerState();
  const { status } = useAccountDataStatus();

  useEffect(() => {
    if (status !== 'ready') return;
    const run = () => {
      const action = takePendingQuickAction();
      if (action) navigate(router, state, action);
    };
    run();
    return subscribePendingQuickAction(run);
  }, [router, state, status]);
}

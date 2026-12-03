import {
  type NavigationBarButtonItem,
  NavigationView,
  VStack,
} from '@/components';
import { useI18n } from '@/i18n';
import { useLedgerState } from '@/providers/ledger-provider';
import {
  getActiveObjects,
  getArchivedObjects,
  getCurrentMonth,
  getMonthStatus,
  getObjectServices,
} from '@/services/ledger';
import { useAccountDataStatus } from '@/providers/account-data-provider';
import { AccountDataGate, ObjectsSkeleton } from '@/views/account-data';
import { EmptyStateView, ObjectCard, SectionHeader } from '@/views';
import { useRouter } from 'expo-router';

export default function Index() {
  const router = useRouter();
  const { t, format } = useI18n();
  const addButton: NavigationBarButtonItem = {
    id: 'add',
    title: t.objects.list.add,
    icon: 'plus',
    iconBackground: 'plusSoft',
    testID: 'objects.nav.add',
  };
  const archiveButton: NavigationBarButtonItem = {
    id: 'archive',
    title: t.objects.list.archive,
    icon: 'archive',
    iconBackground: 'surface2',
    testID: 'objects.nav.archive',
  };
  const addObject = () => router.push('/object-form');
  const { status } = useAccountDataStatus();
  const state = useLedgerState();
  const month = getCurrentMonth();
  const objects = getActiveObjects(state);
  const hasArchived = getArchivedObjects(state).length > 0;
  const count = objects.length;
  const isReady = status === 'ready';
  const isEmpty = isReady && count === 0;
  // Коли всі адреси в архіві, лишається кнопка «Архів» — інакше до них не дійти
  const navigationButtons = !isReady
    ? []
    : !isEmpty
      ? [addButton, archiveButton]
      : hasArchived
        ? [archiveButton]
        : [];

  const subtitle = !isReady
    ? format.monthTitle(month)
    : isEmpty
      ? t.objects.list.empty
      : t.objects.list.subtitle(
          count,
          t.format.plural.address(count),
          format.monthTitle(month),
        );

  return (
    <NavigationView
      title={t.objects.list.title}
      subtitle={subtitle}
      testID='objects.screen'
      barType='blue'
      contentInsets={{ bottom: 32 }}
      navigationBarButtons={navigationButtons}
      onNavigationButtonPress={(id) => {
        if (id === 'add') addObject();
        if (id === 'archive') router.push('/archive');
      }}
    >
      <AccountDataGate skeleton={<ObjectsSkeleton />}>
        {isEmpty ? (
          <EmptyStateView
            icon='house'
            title={t.objects.list.emptyTitle}
            message={t.objects.list.emptyMessage}
            actionTitle={t.objects.list.add}
            actionTestID='objects.empty.add'
            onAction={addObject}
          />
        ) : (
          <VStack spacing={12}>
            <SectionHeader title={t.objects.list.section} />
            {objects.map((object, index) => (
              <ObjectCard
                key={object.id}
                testID={`objects.card.${index}`}
                object={object}
                services={getObjectServices(state, object.id)}
                month={month}
                status={getMonthStatus(state, object.id, month)}
                onPress={() =>
                  router.push({
                    pathname: '/[objectId]',
                    params: { objectId: object.id },
                  })
                }
              />
            ))}
          </VStack>
        )}
      </AccountDataGate>
    </NavigationView>
  );
}

import { NavigationView, ThemedText, VStack } from '@/components';
import { useI18n } from '@/i18n';
import {
  useLedger,
  useLedgerObject,
  useLedgerState,
} from '@/providers/ledger-provider';
import {
  getObjectServices,
  isObjectReadOnly,
  type LedgerService,
} from '@/services/ledger';
import {
  EmptyStateView,
  ListCard,
  ListRow,
  SectionHeader,
  ServiceIcon,
  SwipeableRow,
} from '@/views';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';

export default function ObjectServices() {
  const router = useRouter();
  const { objectId } = useLocalSearchParams<{ objectId: string }>();
  const ledger = useLedger();
  const state = useLedgerState();
  const object = useLedgerObject(objectId);
  const { t, format } = useI18n();
  const text = t.services.list;

  if (!object) return null;

  // Архівований обʼєкт: послуги лише для перегляду
  const isReadOnly = isObjectReadOnly(object);

  const services = getObjectServices(state, object.id);

  const openForm = (serviceId?: string) =>
    router.push({
      pathname: '/[objectId]/service-form',
      params: serviceId
        ? { objectId: object.id, serviceId }
        : { objectId: object.id },
    });

  const confirmDelete = (service: LedgerService) =>
    Alert.alert(text.deleteConfirm(service.name), text.deleteMessage, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: text.delete,
        style: 'destructive',
        onPress: () => ledger.deleteService(service.id),
      },
    ]);

  return (
    <NavigationView
      type='short'
      title={text.title}
      barType='blue'
      testID='services.screen'
      contentInsets={{ bottom: 32 }}
      navigationBarButtons={
        isReadOnly
          ? []
          : [
              {
                id: 'add',
                title: text.add,
                icon: 'plus',
                iconBackground: 'plusSoft',
                testID: 'services.nav.add',
              },
            ]
      }
      onNavigationButtonPress={() => openForm()}
    >
      {services.length === 0 ? (
        <EmptyStateView
          icon='electricity'
          title={text.emptyTitle}
          message={text.emptyMessage}
          actionTitle={isReadOnly ? undefined : text.add}
          actionTestID='services.empty.add'
          onAction={() => openForm()}
        />
      ) : (
        <VStack spacing={12}>
          <VStack spacing={2}>
            <SectionHeader title={text.section} />
            <ThemedText color='muted' font='caption'>
              {format.address(object)}
            </ThemedText>
          </VStack>

          <ListCard>
            {services.map((service, index) => (
              <SwipeableRow
                key={service.id}
                enabled={!isReadOnly}
                actions={[
                  {
                    title: text.edit,
                    icon: 'pencil',
                    background: 'blue',
                    testID: `services.row.${index}.edit`,
                    onPress: () => openForm(service.id),
                  },
                  {
                    title: text.delete,
                    icon: 'trash',
                    background: 'coral',
                    testID: `services.row.${index}.delete`,
                    onPress: () => confirmDelete(service),
                  },
                ]}
              >
                <ListRow
                  leading={<ServiceIcon icon={service.icon} />}
                  testID={`services.row.${index}`}
                  onPress={isReadOnly ? undefined : () => openForm(service.id)}
                >
                  <ThemedText font='rowTitle'>{service.name}</ThemedText>
                  <ThemedText color='muted' font='caption'>
                    {`${t.format.billingModeShort[service.mode]} · ${format.tariff(service)}`}
                  </ThemedText>
                </ListRow>
              </SwipeableRow>
            ))}
          </ListCard>

          <ThemedText color='muted' font='caption'>
            {text.swipeHint}
          </ThemedText>
        </VStack>
      )}
    </NavigationView>
  );
}

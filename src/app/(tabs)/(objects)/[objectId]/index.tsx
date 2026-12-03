import {
  AppImage,
  type NavigationBarButtonItem,
  NavigationView,
  ThemedBadge,
  ThemedText,
  VStack,
} from '@/components';
import { monthAppearance } from '@/constants/month-emoji';
import { type Translations, useI18n } from '@/i18n';
import {
  useLedger,
  useLedgerObject,
  useLedgerState,
} from '@/providers/ledger-provider';
import {
  getMonthStatus,
  getObjectMonths,
  getObjectServices,
  isObjectReadOnly,
  type MonthKey,
  parseMonthKey,
} from '@/services/ledger';
import {
  EmojiTile,
  EmptyStateView,
  ListCard,
  ListRow,
  MonthPickerSheet,
  SectionHeader,
  SwipeableRow,
} from '@/views';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

// Набір кнопок однаковий для нового й заповненого обʼєкта; архівований
// обʼєкт лише для перегляду: повернути з архіву або видалити
const getNavigationButtons = (
  t: Translations,
  isReadOnly: boolean,
): NavigationBarButtonItem[] => {
  const text = t.objects.object;
  const deleteButton: NavigationBarButtonItem = {
    id: 'delete',
    title: text.delete,
    icon: 'trash',
    iconBackground: 'coralSoft',
    testID: 'object.nav.delete',
  };
  if (isReadOnly) {
    return [
      {
        id: 'restore',
        title: text.restore,
        icon: 'archive',
        iconBackground: 'greenSoft',
        testID: 'object.nav.restore',
      },
      deleteButton,
    ];
  }
  return [
    {
      id: 'add-month',
      title: text.addMonth,
      icon: 'calendar',
      iconBackground: 'greenSoft',
      testID: 'object.nav.addMonth',
    },
    {
      id: 'add-service',
      title: text.addService,
      icon: 'plus',
      iconBackground: 'plusSoft',
      testID: 'object.nav.addService',
    },
    {
      id: 'services',
      title: text.services,
      icon: 'gauge',
      iconBackground: 'surface2',
      testID: 'object.nav.services',
    },
    {
      id: 'edit',
      title: text.edit,
      icon: 'pencil',
      iconBackground: 'blueSoft',
      testID: 'object.nav.edit',
    },
    {
      id: 'archive',
      title: text.archive,
      icon: 'archive',
      iconBackground: 'surface2',
      testID: 'object.nav.archive',
    },
    deleteButton,
  ];
};

// Групує місяці за роками зі збереженням порядку (найновіші першими)
const groupByYear = (months: MonthKey[]) => {
  const groups = new Map<number, MonthKey[]>();
  months.forEach((month) => {
    const { year } = parseMonthKey(month);
    groups.set(year, [...(groups.get(year) ?? []), month]);
  });
  return [...groups.entries()];
};

export default function ObjectMonths() {
  const router = useRouter();
  const { objectId } = useLocalSearchParams<{ objectId: string }>();
  const ledger = useLedger();
  const state = useLedgerState();
  const object = useLedgerObject(objectId);
  const [isMonthSheetVisible, setMonthSheetVisible] = useState(false);
  const [monthSheetKey, setMonthSheetKey] = useState(0);
  const { t, format } = useI18n();
  const text = t.objects.object;

  if (!object) return null;

  const isReadOnly = isObjectReadOnly(object);
  const months = getObjectMonths(state, object.id);
  const hasServices = getObjectServices(state, object.id).length > 0;

  const addService = () =>
    router.push({
      pathname: '/[objectId]/service-form',
      params: { objectId: object.id },
    });

  const addMonth = () => {
    // key скидає вибір шторки при кожному відкритті
    setMonthSheetKey((key) => key + 1);
    setMonthSheetVisible(true);
  };

  const confirmDelete = () =>
    Alert.alert(text.deleteConfirm, text.deleteMessage, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: text.delete,
        style: 'destructive',
        onPress: async () => {
          router.back();
          await ledger.deleteObject(object.id);
        },
      },
    ]);

  const confirmArchive = () =>
    Alert.alert(text.archiveConfirm, text.archiveMessage, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: text.archive,
        onPress: () => {
          router.back();
          ledger.setObjectArchive(object.id, { archived: true });
        },
      },
    ]);

  const confirmDeleteMonth = (month: MonthKey) =>
    Alert.alert(
      text.deleteMonthConfirm(format.monthTitle(month)),
      text.deleteMonthMessage,
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: text.delete,
          style: 'destructive',
          onPress: () => ledger.deleteMonth(object.id, month),
        },
      ],
    );

  const onButtonPress = (id: string) => {
    switch (id) {
      case 'add-month':
        addMonth();
        break;
      case 'add-service':
        addService();
        break;
      case 'services':
        router.push({
          pathname: '/[objectId]/services',
          params: { objectId: object.id },
        });
        break;
      case 'edit':
        router.push({
          pathname: '/object-form',
          params: { objectId: object.id },
        });
        break;
      case 'archive':
        confirmArchive();
        break;
      case 'restore':
        ledger.setObjectArchive(object.id, { archived: false });
        break;
      case 'delete':
        confirmDelete();
        break;
    }
  };

  return (
    <NavigationView
      type='short'
      title={format.shortAddress(object)}
      barType='blue'
      testID='object.screen'
      contentInsets={{ bottom: 32 }}
      navigationBarButtons={getNavigationButtons(t, isReadOnly)}
      onNavigationButtonPress={onButtonPress}
    >
      {months.length === 0 && isReadOnly ? (
        <EmptyStateView
          icon='calendar'
          title={text.archivedEmptyTitle}
          message={text.archivedEmptyMessage}
          showsPlusBadge={false}
        />
      ) : months.length === 0 && !hasServices ? (
        <EmptyStateView
          icon='calendar'
          title={text.emptyTitle}
          message={text.emptyNoServicesMessage}
          actionTitle={text.addService}
          actionTestID='object.empty.addService'
          onAction={addService}
        />
      ) : months.length === 0 ? (
        <EmptyStateView
          icon='calendar'
          title={text.emptyTitle}
          message={text.emptyMessage}
          actionTitle={text.addMonth}
          actionTestID='object.empty.addMonth'
          onAction={addMonth}
        />
      ) : (
        <VStack spacing={24}>
          {groupByYear(months).map(([year, yearMonths], index) => (
            <VStack key={year} spacing={12}>
              <SectionHeader
                title={String(year)}
                trailing={index === 0 ? text.pickMonth : undefined}
              />
              {yearMonths.map((month) => {
                const status = getMonthStatus(state, object.id, month);
                const appearance =
                  monthAppearance[parseMonthKey(month).monthIndex];
                return (
                  <ListCard key={month}>
                    <SwipeableRow
                      enabled={!isReadOnly}
                      actions={[
                        {
                          title: text.delete,
                          icon: 'trash',
                          background: 'coral',
                          testID: `object.month.${month}.delete`,
                          onPress: () => confirmDeleteMonth(month),
                        },
                      ]}
                    >
                      <ListRow
                        leading={
                          appearance && (
                            <EmojiTile
                              emoji={appearance.emoji}
                              background={appearance.background}
                            />
                          )
                        }
                        trailing={
                          status === 'new' ? (
                            <ThemedBadge text={text.monthNew} type='red' />
                          ) : (
                            // Заповнений місяць — лише галочка, без фону
                            <AppImage icon='check' role='inline' />
                          )
                        }
                        testID={`object.month.${month}`}
                        onPress={() =>
                          router.push({
                            pathname: '/[objectId]/[month]',
                            params: { objectId: object.id, month },
                          })
                        }
                      >
                        <ThemedText font='rowTitle'>
                          {format.monthName(month)}
                        </ThemedText>
                        <ThemedText color='muted' font='caption'>
                          {status === 'new'
                            ? text.monthNeedsReadings
                            : text.monthFilled}
                        </ThemedText>
                      </ListRow>
                    </SwipeableRow>
                  </ListCard>
                );
              })}
            </VStack>
          ))}
        </VStack>
      )}

      <MonthPickerSheet
        key={`month-${monthSheetKey}`}
        visible={isMonthSheetVisible}
        addedMonths={months}
        saveTitle={text.addMonth}
        onClose={() => setMonthSheetVisible(false)}
        onSave={async (month) => {
          setMonthSheetVisible(false);
          await ledger.addMonths(object.id, [month]);
        }}
      />
    </NavigationView>
  );
}

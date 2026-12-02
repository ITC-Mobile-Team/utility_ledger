import { iconTiles } from '@/constants/icon-sizes';
import {
  type NavigationBarButtonItem,
  NavigationBarIconButton,
  NavigationView,
  ThemedText,
  VStack,
} from '@/components';
import {
  useLedger,
  useLedgerObject,
  useLedgerState,
} from '@/providers/ledger-provider';
import {
  calculateMonth,
  calculateService,
  formatMoney,
  formatMonthTitle,
  formatShortAddress,
  formatReading,
  getMeterFormat,
  getDaysInMonth,
  getMonthName,
  getObjectMonths,
  getPreviousMonth,
  getReading,
  isMonthKey,
  isObjectReadOnly,
  type LedgerService,
  type LedgerState,
  type MonthKey,
  pluralForms,
  pluralize,
  type ServiceBill,
} from '@/services/ledger';
import {
  confirmResetEntry,
  DaysSheet,
  EmptyStateView,
  ListCard,
  ListRow,
  MonthPickerSheet,
  SectionHeader,
  ServiceIcon,
  StatusLine,
  SwipeableRow,
  UndoToast,
} from '@/views';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressable } from '@/components';

const monthButtons: NavigationBarButtonItem[] = [
  {
    id: 'bill',
    title: 'Розрахунок',
    icon: 'document',
    iconBackground: 'blueSoft',
    testID: 'month.nav.bill',
  },
  {
    id: 'services',
    title: 'Послуги обʼєкта',
    icon: 'gauge',
    iconBackground: 'surface2',
    testID: 'month.nav.services',
  },
];

const rowIconSize = iconTiles.menu;

// Внесений показник — спожите за місяць; невнесений — підказка з минулого місяця
const meterSubtitle = (
  state: LedgerState,
  month: MonthKey,
  { service, previous = 0, current, consumption, night }: ServiceBill,
) => {
  const { fractionDigits } = getMeterFormat(service);
  const fmt = (value: number) => formatReading(value, fractionDigits);
  if (current !== undefined) {
    return night
      ? `☀️ +${fmt(consumption ?? 0)} · 🌙 +${fmt(night.consumption ?? 0)} ${service.unit}`
      : `+${fmt(consumption ?? 0)} ${service.unit}`;
  }
  const last = calculateService(state, service, getPreviousMonth(month));
  if (last.consumption !== undefined) {
    const total = last.consumption + (last.night?.consumption ?? 0);
    return `Минулого місяця ${fmt(total)} ${service.unit}`;
  }
  return night
    ? `Попередній: ☀️ ${fmt(previous)} · 🌙 ${fmt(night.previous)} ${service.unit}`
    : `Попередній: ${fmt(previous)} ${service.unit}`;
};

// Чи внесено за місяць значення, яке можна скинути
const hasEntry = (state: LedgerState, serviceId: string, month: MonthKey) =>
  getReading(state, serviceId, month) !== undefined ||
  state.dayCounts.some((d) => d.serviceId === serviceId && d.month === month) ||
  state.amounts.some((a) => a.serviceId === serviceId && a.month === month);

type ResetUndo = {
  id: number;
  text: string;
  restore: () => Promise<void>;
};

// «Залишилось внести 1 показник, 2 суми і дні для 1 послуги» або «Усе внесено»
const missingText = (readings: number, sums: number, days: number) => {
  const parts = [
    readings > 0 && `${readings} ${pluralize(readings, pluralForms.reading)}`,
    sums > 0 && `${sums} ${pluralize(sums, pluralForms.sum)}`,
    days > 0 &&
      `дні для ${days} ${pluralize(days, pluralForms.serviceGenitive)}`,
  ].filter((part): part is string => Boolean(part));
  if (parts.length === 0) return 'Усе внесено';
  const last = parts.pop();
  return `Залишилось внести ${parts.length > 0 ? `${parts.join(', ')} і ${last}` : last}`;
};

export default function MonthServices() {
  const router = useRouter();
  const { objectId, month } = useLocalSearchParams<{
    objectId: string;
    month: string;
  }>();
  const ledger = useLedger();
  const state = useLedgerState();
  const object = useLedgerObject(objectId);
  // Послуга лишається вибраною під час анімації закриття шторки
  const [daysServiceId, setDaysServiceId] = useState<string>();
  const [isDaysSheetVisible, setDaysSheetVisible] = useState(false);
  const [daysSheetKey, setDaysSheetKey] = useState(0);
  const [undo, setUndo] = useState<ResetUndo>();
  const [isMonthSheetVisible, setMonthSheetVisible] = useState(false);
  const [monthSheetKey, setMonthSheetKey] = useState(0);

  if (!object || !isMonthKey(month)) return null;

  // Архівований обʼєкт: лише перегляд, без внесення й скидання
  const isReadOnly = isObjectReadOnly(object);

  const { items, total } = calculateMonth(state, object.id, month);
  const meters = items.filter((item) => item.service.mode === 'meter');
  const byDays = items.filter((item) => item.service.mode === 'day');
  const fixed = items.filter((item) => item.service.mode === 'fixed');
  const invoices = items.filter((item) => item.service.mode === 'invoice');
  const missingReadings = meters.filter(
    (item) => item.current === undefined,
  ).length;
  const missingSums = invoices.filter((item) => item.amount === null).length;
  const missingDays = byDays.filter((item) => item.amount === null).length;
  const daysItem = byDays.find((item) => item.service.id === daysServiceId);
  const daysInMonth = getDaysInMonth(month);

  // onConfirm — що зробити одразу після підтвердження (напр. закрити шторку)
  const resetEntry = (service: LedgerService, onConfirm?: () => void) =>
    confirmResetEntry(service, month, async () => {
      onConfirm?.();
      // Знімок до скидання, щоб «Повернути» відновило саме його
      const snapshot = ledger.getSnapshot();
      const isEntry = (e: { serviceId: string; month: MonthKey }) =>
        e.serviceId === service.id && e.month === month;
      const reading = snapshot.readings.find(isEntry);
      const dayCount = snapshot.dayCounts.find(isEntry);
      const amount = snapshot.amounts.find(isEntry);
      await ledger.resetEntry(service.id, month);
      setUndo({
        id: Date.now(),
        text: `«${service.name}» скинуто`,
        restore: async () => {
          if (reading) await ledger.setReading(reading);
          if (dayCount) await ledger.setDayCount(dayCount);
          if (amount) await ledger.setAmount(amount);
        },
      });
    });

  // Рядок з внесеним значенням свайпом уліво відкриває «Скинути»
  const resettable = (service: LedgerService, row: ReactNode) =>
    hasEntry(state, service.id, month) ? (
      <SwipeableRow
        key={service.id}
        enabled={!isReadOnly}
        actions={[
          {
            title: 'Скинути',
            icon: 'reset',
            background: 'coral',
            onPress: () => resetEntry(service),
          },
        ]}
      >
        {row}
      </SwipeableRow>
    ) : (
      <View key={service.id}>{row}</View>
    );
  const canResetAny =
    !isReadOnly &&
    [...meters, ...invoices, ...byDays].some((item) =>
      hasEntry(state, item.service.id, month),
    );

  const openBill = () =>
    router.push({
      pathname: '/[objectId]/[month]/bill',
      params: { objectId: object.id, month },
    });

  const openServices = () =>
    router.push({
      pathname: '/[objectId]/services',
      params: { objectId: object.id },
    });

  const openReading = (serviceId: string) =>
    router.push({
      pathname: '/[objectId]/[month]/reading',
      params: { objectId: object.id, month, serviceId },
    });

  const openAmount = (serviceId: string) =>
    router.push({
      pathname: '/[objectId]/[month]/amount',
      params: { objectId: object.id, month, serviceId },
    });

  return (
    <View style={styles.flex}>
      <NavigationView
        title={formatMonthTitle(month)}
        subtitle={formatShortAddress(object)}
        headerAccessory={
          !isReadOnly && (
            <NavigationBarIconButton
              content={{ icon: 'calendar' }}
              tone='colored'
              accessibilityLabel='Змінити місяць'
              testID='month.change'
              onPress={() => {
                setMonthSheetKey((key) => key + 1);
                setMonthSheetVisible(true);
              }}
            />
          )
        }
        barType='blue'
        contentInsets={{ bottom: 32 }}
        testID='month.screen'
        navigationBarButtons={isReadOnly ? [] : monthButtons}
        onNavigationButtonPress={(id) => {
          if (id === 'bill') openBill();
          if (id === 'services') openServices();
        }}
      >
        {items.length === 0 ? (
          <EmptyStateView
            icon='gauge'
            title='Нічого вносити'
            message='За цей місяць немає послуг. Додайте послугу обʼєкта, щоб вносити показники й бачити суму до сплати.'
            actionTitle={isReadOnly ? undefined : 'Додати послугу'}
            actionTestID='month.empty.addService'
            onAction={() =>
              router.push({
                pathname: '/[objectId]/service-form',
                params: { objectId: object.id },
              })
            }
          />
        ) : (
          <VStack spacing={20}>
            <Pressable
              accessibilityRole='button'
              testID='month.total'
              onPress={openBill}
              style={(state) => state.pressed && styles.pressed}
            >
              <ListCard style={styles.totalCard}>
                <VStack spacing={6}>
                  <VStack style={styles.totalRow}>
                    <ThemedText color='muted' font='labelMedium'>
                      {`До сплати за ${getMonthName(month).toLocaleLowerCase('uk')}`}
                    </ThemedText>
                    <ThemedText font='monthTotal'>
                      {formatMoney(total)}
                    </ThemedText>
                  </VStack>
                  <StatusLine
                    tone={
                      missingReadings + missingSums + missingDays > 0
                        ? 'attention'
                        : 'done'
                    }
                    text={missingText(
                      missingReadings,
                      missingSums,
                      missingDays,
                    )}
                  />
                </VStack>
              </ListCard>
            </Pressable>

            {meters.length > 0 && (
              <Section title='Показники'>
                <ListCard>
                  {meters.map((item, index) =>
                    resettable(
                      item.service,
                      <ListRow
                        testID={`month.meter.${index}`}
                        leading={
                          <ServiceIcon
                            icon={item.service.icon}
                            size={rowIconSize}
                          />
                        }
                        trailing={<RowValue amount={item.amount} />}
                        onPress={
                          isReadOnly
                            ? undefined
                            : () => openReading(item.service.id)
                        }
                      >
                        <ThemedText font='rowTitle'>
                          {item.service.name}
                        </ThemedText>
                        <ThemedText color='muted' font='caption'>
                          {meterSubtitle(state, month, item)}
                        </ThemedText>
                      </ListRow>,
                    ),
                  )}
                </ListCard>
              </Section>
            )}

            {invoices.length > 0 && (
              <Section title='Рахунки'>
                <ListCard>
                  {invoices.map((item, index) =>
                    resettable(
                      item.service,
                      <ListRow
                        testID={`month.invoice.${index}`}
                        leading={
                          <ServiceIcon
                            icon={item.service.icon}
                            size={rowIconSize}
                          />
                        }
                        trailing={<RowValue amount={item.amount} />}
                        onPress={
                          isReadOnly
                            ? undefined
                            : () => openAmount(item.service.id)
                        }
                      >
                        <ThemedText font='rowTitle'>
                          {item.service.name}
                        </ThemedText>
                        <ThemedText color='muted' font='caption'>
                          Сума з рахунку
                        </ThemedText>
                      </ListRow>,
                    ),
                  )}
                </ListCard>
              </Section>
            )}

            {byDays.length > 0 && (
              <Section title='За днями'>
                <ListCard>
                  {byDays.map((item, index) => {
                    const days = item.days;
                    return resettable(
                      item.service,
                      <ListRow
                        testID={`month.days.${index}`}
                        leading={
                          <ServiceIcon
                            icon={item.service.icon}
                            size={rowIconSize}
                          />
                        }
                        trailing={<RowValue amount={item.amount} />}
                        onPress={
                          isReadOnly
                            ? undefined
                            : () => {
                                setDaysServiceId(item.service.id);
                                setDaysSheetKey((key) => key + 1);
                                setDaysSheetVisible(true);
                              }
                        }
                      >
                        <ThemedText font='rowTitle'>
                          {item.service.name}
                        </ThemedText>
                        <ThemedText color='muted' font='caption'>
                          {days === undefined
                            ? `Ставка ${formatMoney(item.service.tariff)} / день`
                            : days === daysInMonth
                              ? `Весь місяць · ${days} ${pluralize(days, pluralForms.day)}`
                              : `${days} з ${daysInMonth} ${pluralize(daysInMonth, pluralForms.day)}`}
                        </ThemedText>
                      </ListRow>,
                    );
                  })}
                </ListCard>
              </Section>
            )}

            {canResetAny && (
              <ThemedText color='muted' font='caption' style={styles.resetHint}>
                Помилились? Проведіть ліворуч по послузі, щоб скинути внесене
                значення.
              </ThemedText>
            )}

            {fixed.length > 0 && (
              <Section title='Автоматично'>
                <ListCard>
                  {fixed.map((item) => (
                    <ListRow
                      key={item.service.id}
                      leading={
                        <ServiceIcon
                          icon={item.service.icon}
                          size={rowIconSize}
                        />
                      }
                      trailing={
                        // Сума в одну колонку з сумами рядків зі стрілкою
                        <View style={styles.chevronGap}>
                          <RowValue amount={item.amount ?? 0} />
                        </View>
                      }
                      showsChevron={false}
                    >
                      <ThemedText font='rowTitle'>
                        {item.service.name}
                      </ThemedText>
                      <ThemedText color='muted' font='caption'>
                        Фіксована сума
                      </ThemedText>
                    </ListRow>
                  ))}
                </ListCard>
              </Section>
            )}
          </VStack>
        )}

        <DaysSheet
          // key скидає локальний стан шторки при кожному відкритті
          key={`days-${daysSheetKey}`}
          visible={isDaysSheetVisible}
          service={daysItem?.service}
          month={month}
          days={daysItem?.days ?? daysInMonth}
          onClose={() => setDaysSheetVisible(false)}
          onSave={async (days) => {
            if (daysItem) {
              await ledger.setDayCount({
                serviceId: daysItem.service.id,
                month,
                days,
              });
            }
            setDaysSheetVisible(false);
          }}
          onReset={
            daysItem && hasEntry(state, daysItem.service.id, month)
              ? // Alert поверх шторки: закривати Modal до нього на iOS ненадійно
                () =>
                  resetEntry(daysItem.service, () => setDaysSheetVisible(false))
              : undefined
          }
        />
        <MonthPickerSheet
          key={`month-${monthSheetKey}`}
          visible={isMonthSheetVisible}
          addedMonths={getObjectMonths(state, object.id)}
          editingMonth={month}
          saveTitle='Зберегти'
          onClose={() => setMonthSheetVisible(false)}
          onSave={async (next) => {
            setMonthSheetVisible(false);
            await ledger.moveMonth(object.id, month, next);
            // Скидання стосувалось старого місяця
            setUndo(undefined);
            router.setParams({ month: next });
          }}
        />
      </NavigationView>

      {undo && (
        <UndoToast
          key={undo.id}
          text={undo.text}
          onUndo={() => {
            undo.restore();
            setUndo(undefined);
          }}
          onHide={() => setUndo(undefined)}
        />
      )}
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <VStack spacing={8}>
      <SectionHeader title={title} variant='overline' />
      {children}
    </VStack>
  );
}

// Сума справа в рядку; без суми — заклик внести значення
function RowValue({ amount }: { amount: number | null }) {
  return amount === null ? (
    <ThemedText color='coralInk' font='rowTitle'>
      Внести
    </ThemedText>
  ) : (
    <ThemedText font='rowTitle' style={styles.amount}>
      {formatMoney(amount)}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  // Ширина стрілки (18) + відступ рядка (12)
  chevronGap: {
    marginRight: 30,
  },
  resetHint: {
    marginTop: -14,
    marginHorizontal: 4,
  },
  totalCard: {
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 12,
  },
  amount: {
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.7,
  },
});

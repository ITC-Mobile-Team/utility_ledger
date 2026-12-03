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
import { type I18n, useI18n } from '@/i18n';
import {
  calculateMonth,
  calculateService,
  getMeterFormat,
  getDaysInMonth,
  getObjectMonths,
  getPreviousMonth,
  getReading,
  isMonthKey,
  isObjectReadOnly,
  type LedgerService,
  type LedgerState,
  type MonthKey,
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

const monthButtons = (t: I18n['t']): NavigationBarButtonItem[] => [
  {
    id: 'bill',
    title: t.month.nav.bill,
    icon: 'document',
    iconBackground: 'blueSoft',
    testID: 'month.nav.bill',
  },
  {
    id: 'services',
    title: t.month.nav.services,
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
  { t, format }: Pick<I18n, 't' | 'format'>,
) => {
  const { fractionDigits } = getMeterFormat(service);
  const fmt = (value: number) => format.reading(value, fractionDigits);
  if (current !== undefined) {
    return night
      ? `☀️ +${fmt(consumption ?? 0)} · 🌙 +${fmt(night.consumption ?? 0)} ${service.unit}`
      : `+${fmt(consumption ?? 0)} ${service.unit}`;
  }
  const last = calculateService(state, service, getPreviousMonth(month));
  if (last.consumption !== undefined) {
    const total = last.consumption + (last.night?.consumption ?? 0);
    return t.month.lastMonth(`${fmt(total)} ${service.unit}`);
  }
  return t.month.previous(
    night
      ? `☀️ ${fmt(previous)} · 🌙 ${fmt(night.previous)} ${service.unit}`
      : `${fmt(previous)} ${service.unit}`,
  );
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
const missingText = (
  readings: number,
  sums: number,
  days: number,
  t: I18n['t'],
) => {
  const { plural } = t.format;
  const parts = [
    readings > 0 && `${readings} ${plural.reading(readings)}`,
    sums > 0 && `${sums} ${plural.sum(sums)}`,
    days > 0 && t.month.daysFor(days, plural.serviceGenitive(days)),
  ].filter((part): part is string => Boolean(part));
  if (parts.length === 0) return t.month.allEntered;
  const last = parts.pop() ?? '';
  return t.month.missing(
    parts.length > 0 ? `${parts.join(', ')} ${t.month.and} ${last}` : last,
  );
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
  const i18n = useI18n();
  const { t, format } = i18n;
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
    confirmResetEntry(service, month, i18n, async () => {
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
        text: t.month.resetDone(service.name),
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
            title: t.month.reset,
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
        title={format.monthTitle(month)}
        subtitle={format.shortAddress(object)}
        headerAccessory={
          !isReadOnly && (
            <NavigationBarIconButton
              content={{ icon: 'calendar' }}
              tone='colored'
              accessibilityLabel={t.month.changeMonth}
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
        navigationBarButtons={isReadOnly ? [] : monthButtons(t)}
        onNavigationButtonPress={(id) => {
          if (id === 'bill') openBill();
          if (id === 'services') openServices();
        }}
      >
        {items.length === 0 ? (
          <EmptyStateView
            icon='gauge'
            title={t.month.emptyTitle}
            message={t.month.emptyMessage}
            actionTitle={isReadOnly ? undefined : t.month.addService}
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
                      {t.month.totalFor(format.monthFor(month))}
                    </ThemedText>
                    <ThemedText font='monthTotal'>
                      {format.money(total)}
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
                      t,
                    )}
                  />
                </VStack>
              </ListCard>
            </Pressable>

            {meters.length > 0 && (
              <Section title={t.month.sections.meters}>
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
                          {meterSubtitle(state, month, item, i18n)}
                        </ThemedText>
                      </ListRow>,
                    ),
                  )}
                </ListCard>
              </Section>
            )}

            {invoices.length > 0 && (
              <Section title={t.month.sections.invoices}>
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
                          {t.month.invoiceSubtitle}
                        </ThemedText>
                      </ListRow>,
                    ),
                  )}
                </ListCard>
              </Section>
            )}

            {byDays.length > 0 && (
              <Section title={t.month.sections.byDays}>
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
                            ? t.month.dayRate(format.money(item.service.tariff))
                            : days === daysInMonth
                              ? t.month.wholeMonth(
                                  `${days} ${t.format.plural.day(days)}`,
                                )
                              : t.month.daysOf(
                                  days,
                                  `${daysInMonth} ${t.format.plural.day(daysInMonth)}`,
                                )}
                        </ThemedText>
                      </ListRow>,
                    );
                  })}
                </ListCard>
              </Section>
            )}

            {canResetAny && (
              <ThemedText color='muted' font='caption' style={styles.resetHint}>
                {t.month.resetHint}
              </ThemedText>
            )}

            {fixed.length > 0 && (
              <Section title={t.month.sections.fixed}>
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
                        {t.month.fixedSubtitle}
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
          saveTitle={t.common.save}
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
  const { t, format } = useI18n();
  return amount === null ? (
    <ThemedText color='coralInk' font='rowTitle'>
      {t.month.enter}
    </ThemedText>
  ) : (
    <ThemedText font='rowTitle' style={styles.amount}>
      {format.money(amount)}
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

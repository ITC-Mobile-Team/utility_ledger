import {
  ActionButton,
  AppImage,
  Chevron,
  HStack,
  NavigationView,
  ThemedText,
  ThemedView,
  VStack,
  Pressable,
} from '@/components';
import { iconTiles } from '@/constants/icon-sizes';
import { useLedgerObject, useLedgerState } from '@/providers/ledger-provider';
import {
  calculateMonth,
  formatMoney,
  formatMonthTitle,
  formatReading,
  getMeterFormat,
  isObjectReadOnly,
  formatShortAddress,
  formatTariff,
  getMonthName,
  isMonthKey,
  type MonthKey,
  pluralForms,
  pluralize,
  type ServiceBill,
} from '@/services/ledger';
import { ServiceIcon } from '@/views';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  type CSSTransitionProperties,
} from 'react-native-reanimated';

// Рядок у розгорнутих деталях послуги; 'divider' — тонка лінія між блоками
type DetailLine = { label: string; value: string } | 'divider';

type BillRow = {
  subtitle: string;
  lines: DetailLine[];
};

const range = (
  previous: number,
  current: number,
  format: (value: number) => string,
) => `${format(previous)} → ${format(current)}`;

const describe = (item: ServiceBill, month: MonthKey): BillRow => {
  const { service } = item;
  const unit = service.unit;
  switch (service.mode) {
    case 'meter': {
      // Показники з дробовою частиною за форматом барабана послуги
      const { fractionDigits } = getMeterFormat(service);
      const fmt = (value: number) => formatReading(value, fractionDigits);
      const previous = item.previous ?? 0;
      if (item.current === undefined) {
        return {
          subtitle: 'Показник ще не внесено',
          lines: [
            item.night
              ? { label: '☀️ День, попередній', value: fmt(previous) }
              : { label: 'Попередній показник', value: fmt(previous) },
            ...(item.night
              ? [
                  {
                    label: '🌙 Ніч, попередній',
                    value: fmt(item.night.previous),
                  },
                ]
              : []),
            'divider',
            { label: 'Тариф', value: formatTariff(service) },
          ],
        };
      }
      const consumption = item.consumption ?? 0;
      if (item.night) {
        const night = item.night;
        const nightConsumption = night.consumption ?? 0;
        const nightTariff = service.nightTariff ?? 0;
        return {
          subtitle: `${fmt(consumption + nightConsumption)} ${unit} · день / ніч`,
          lines: [
            { label: '☀️ День', value: range(previous, item.current, fmt) },
            {
              label: '🌙 Ніч',
              value: range(
                night.previous,
                night.current ?? night.previous,
                fmt,
              ),
            },
            'divider',
            {
              label: `${fmt(consumption)} ${unit} × ${formatMoney(service.tariff)}`,
              value: formatMoney(Math.round(consumption * service.tariff)),
            },
            {
              label: `${fmt(nightConsumption)} ${unit} × ${formatMoney(nightTariff)}`,
              value: formatMoney(Math.round(nightConsumption * nightTariff)),
            },
          ],
        };
      }
      if (item.water) {
        const { water } = item;
        return {
          subtitle: `${fmt(consumption)} ${unit} · вода і стоки`,
          lines: [
            { label: 'Показники', value: range(previous, item.current, fmt) },
            'divider',
            {
              label: `Вода · ${fmt(consumption)} ${unit} × ${formatMoney(service.tariff)}`,
              value: formatMoney(water.supply),
            },
            {
              label: `Стоки · ${fmt(consumption)} ${unit} × ${formatMoney(service.sewageTariff ?? 0)}`,
              value: formatMoney(water.sewage),
            },
            ...(water.fees > 0
              ? [{ label: 'Абонплата', value: formatMoney(water.fees) }]
              : []),
          ],
        };
      }
      return {
        subtitle: `${fmt(consumption)} ${unit} спожито`,
        lines: [
          { label: 'Показники', value: range(previous, item.current, fmt) },
          'divider',
          {
            label: `${fmt(consumption)} ${unit} × ${formatMoney(service.tariff)}`,
            value: formatMoney(item.amount ?? 0),
          },
        ],
      };
    }
    case 'fixed':
      return {
        subtitle: 'Фіксована сума',
        lines: [{ label: 'Щомісяця', value: formatMoney(service.tariff) }],
      };
    case 'day': {
      const days = item.days;
      if (days === undefined) {
        const monthName = getMonthName(month).toLocaleLowerCase('uk');
        return {
          subtitle: 'Дні ще не внесено',
          lines: [
            {
              label: `Кількість днів за ${monthName} ще не внесено`,
              value: '—',
            },
          ],
        };
      }
      return {
        subtitle: `${days} ${pluralize(days, pluralForms.day)}`,
        lines: [
          {
            label: `${days} ${pluralize(days, pluralForms.day)} × ${formatMoney(service.tariff)}`,
            value: formatMoney(item.amount ?? 0),
          },
        ],
      };
    }
    case 'invoice': {
      // «за листопад» — знахідний відмінок збігається з називним
      const monthName = getMonthName(month).toLocaleLowerCase('uk');
      return {
        subtitle:
          item.amount === null ? 'Суму ще не внесено' : 'Сума з рахунку',
        lines: [
          item.amount === null
            ? { label: `Суму за ${monthName} ще не внесено`, value: '—' }
            : {
                label: `Внесено вручну за ${monthName}`,
                value: formatMoney(item.amount),
              },
        ],
      };
    }
  }
};

export default function Bill() {
  const router = useRouter();
  const { objectId, month } = useLocalSearchParams<{
    objectId: string;
    month: string;
  }>();
  const state = useLedgerState();
  const object = useLedgerObject(objectId);
  const [openIds, setOpenIds] = useState<string[]>([]);

  if (!object || !isMonthKey(month)) return null;

  const { items, total, calculatedCount } = calculateMonth(
    state,
    object.id,
    month,
  );

  const groups = [
    {
      title: 'За лічильниками',
      items: items.filter((item) => item.service.mode === 'meter'),
    },
    {
      title: 'Щомісячні платежі',
      items: items.filter((item) => item.service.mode !== 'meter'),
    },
  ].filter((group) => group.items.length > 0);

  const serviceCount = `${items.length} ${pluralize(items.length, pluralForms.service)}`;
  const summary =
    calculatedCount === items.length
      ? `до сплати · ${serviceCount}`
      : `до сплати · розраховано ${calculatedCount} з ${serviceCount}`;

  const toggle = (id: string) =>
    setOpenIds((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );

  return (
    <NavigationView
      type='short'
      title='Розрахунок'
      barType='blue'
      contentInsets={{ bottom: 32 }}
    >
      {/* У макеті між чеком і кнопкою 14 px; зубці вже займають TOOTH_HEIGHT */}
      <VStack spacing={14 - TOOTH_HEIGHT}>
        <ThemedView backgroundColor='surface' style={styles.receipt}>
          <ZigzagEdge edge='top' />
          <ZigzagEdge edge='bottom' />

          <VStack spacing={4} align='center' style={styles.head}>
            <ThemedText color='muted' font='overline' align='center'>
              {formatMonthTitle(month).toLocaleUpperCase('uk')}
            </ThemedText>
            <ThemedText color='muted' font='caption' align='center'>
              {formatShortAddress(object)}
            </ThemedText>
            <ThemedText
              font='receiptTotal'
              color={total === 0 ? 'muted' : 'ink'}
              style={[styles.headTotal, styles.tabular]}
            >
              {formatMoney(total)}
            </ThemedText>
            {items.length > 0 && (
              <ThemedText color='muted' font='caption' align='center'>
                {summary}
              </ThemedText>
            )}
          </VStack>

          {items.length === 0 ? (
            <>
              <Dashed />
              <VStack spacing={10} align='center' style={styles.empty}>
                <ThemedView backgroundColor='surface2' style={styles.emptyIcon}>
                  <AppImage icon='gauge' container={iconTiles.large} />
                </ThemedView>
                <ThemedText font='heading'>Ще нічого рахувати</ThemedText>
                <ThemedText color='muted' font='caption' align='center'>
                  {`Додайте послуги обʼєкта з тарифами та внесіть показники за ${getMonthName(month).toLocaleLowerCase('uk')} — тут зʼявиться чек.`}
                </ThemedText>
              </VStack>
            </>
          ) : (
            groups.map((group) => (
              <View key={group.title}>
                <Dashed />
                <ThemedText color='muted' font='overline' style={styles.group}>
                  {group.title.toLocaleUpperCase('uk')}
                </ThemedText>
                {group.items.map((item) => (
                  <BillItem
                    key={item.service.id}
                    item={item}
                    row={describe(item, month)}
                    open={openIds.includes(item.service.id)}
                    onToggle={() => toggle(item.service.id)}
                  />
                ))}
              </View>
            ))
          )}

          <View style={styles.footer}>
            <Dashed />
            <View style={styles.totalRow}>
              <ThemedText font='rowTitle' style={[styles.flex, styles.bold]}>
                Разом
              </ThemedText>
              <ThemedText
                font='totalValue'
                color={total === 0 ? 'muted' : 'ink'}
                style={styles.tabular}
              >
                {formatMoney(total)}
              </ThemedText>
            </View>
            {items.length > 0 && (
              <ThemedText color='muted' font='caption' style={styles.help}>
                Торкніться послуги, щоб побачити показники й тариф. Це
                розрахунок, а не підтвердження оплати.
              </ThemedText>
            )}
          </View>
        </ThemedView>

        {items.length > 0 ? (
          <ActionButton
            title='Зберегти розрахунок'
            onPress={() => router.back()}
          />
        ) : (
          // Архівований обʼєкт лише для перегляду — послугу не додати
          !isObjectReadOnly(object) && (
            <ActionButton
              title='+  Додати послугу'
              onPress={() =>
                router.push({
                  pathname: '/[objectId]/service-form',
                  params: { objectId: object.id },
                })
              }
            />
          )
        )}
      </VStack>
    </NavigationView>
  );
}

const chevronTransition: CSSTransitionProperties = {
  transitionProperty: 'transform',
  transitionDuration: 200,
  transitionTimingFunction: 'ease-out',
};

type BillItemProps = {
  item: ServiceBill;
  row: BillRow;
  open: boolean;
  onToggle: () => void;
};

function BillItem({ item, row, open, onToggle }: BillItemProps) {
  const isZero = item.amount === null || item.amount === 0;
  return (
    <View>
      <Pressable
        guarded={false}
        accessibilityRole='button'
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={(state) => [styles.itemRow, state.pressed && styles.pressed]}
      >
        <ServiceIcon icon={item.service.icon} size={iconTiles.menu} />
        <VStack spacing={2} style={styles.flex}>
          <ThemedText font='rowTitleCompact'>{item.service.name}</ThemedText>
          <ThemedText color='muted' font='caption'>
            {row.subtitle}
          </ThemedText>
        </VStack>
        <ThemedText
          font='rowTitleCompact'
          color={isZero ? 'muted' : 'ink'}
          style={styles.tabular}
        >
          {item.amount === null ? '—' : formatMoney(item.amount)}
        </ThemedText>
        {/* chevronRight, повернутий донизу; відкритий — догори */}
        <Animated.View
          style={[
            { transform: [{ rotate: open ? '-90deg' : '90deg' }] },
            chevronTransition,
          ]}
        >
          <Chevron direction='right' />
        </Animated.View>
      </Pressable>

      {open && (
        <ThemedView backgroundColor='surface2' style={styles.details}>
          {row.lines.map((line, index) =>
            line === 'divider' ? (
              <ThemedView
                key={index}
                borderColor='line'
                style={styles.detailsDivider}
              />
            ) : (
              <HStack key={index} spacing={12} style={styles.detailsRow}>
                <ThemedText color='muted' font='caption' style={styles.flex}>
                  {line.label}
                </ThemedText>
                <ThemedText font='status' align='right' style={styles.tabular}>
                  {line.value}
                </ThemedText>
              </HStack>
            ),
          )}
        </ThemedView>
      )}
    </View>
  );
}

// Зубці як у макеті: 14 px завширшки, 7 px заввишки
const TOOTH_WIDTH = 14;
const TOOTH_HEIGHT = TOOTH_WIDTH / 2;

function ZigzagEdge({ edge }: { edge: 'top' | 'bottom' }) {
  const [width, setWidth] = useState(0);
  const count = Math.max(1, Math.round(width / TOOTH_WIDTH));
  const step = width / count;
  const side = step / Math.SQRT2;

  return (
    <View
      pointerEvents='none'
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.zigzag, { [edge]: 0 }]}
    >
      {width > 0 &&
        Array.from({ length: count }, (_, index) => (
          <ThemedView
            key={index}
            backgroundColor='surface'
            style={[
              styles.tooth,
              {
                width: side,
                height: side,
                left: index * step + (step - side) / 2,
                [edge]: -side / 2,
              },
            ]}
          />
        ))}
    </View>
  );
}

// Як `border-top: 1.5px dashed` у макеті: штрих і проміжок утричі довші за товщину
const DASH_WIDTH = 1.5;
const DASH_LENGTH = DASH_WIDTH * 3;

// Пунктир малюємо окремими штрихами: `borderStyle: 'dashed'` на iOS заливає
// проміжки чорним і ламає кут на початку лінії. Штрихи на обох кінцях,
// проміжки рівномірно розтягуються на всю ширину
function Dashed() {
  const [width, setWidth] = useState(0);
  const count = Math.max(
    1,
    Math.round((width + DASH_LENGTH) / (DASH_LENGTH * 2)),
  );
  const gap = count > 1 ? (width - count * DASH_LENGTH) / (count - 1) : 0;

  return (
    <View
      pointerEvents='none'
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={styles.dashedLine}
    >
      {width > 0 &&
        Array.from({ length: count }, (_, index) => (
          <ThemedView
            key={index}
            backgroundColor='line'
            style={[styles.dash, { left: index * (DASH_LENGTH + gap) }]}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  receipt: {
    // У макеті відступи 30/26 рахуються від вершин зубців, а тут зубці
    // малюються поза блоком — віднімаємо їхню висоту
    paddingTop: 30 - TOOTH_HEIGHT,
    paddingHorizontal: 20,
    paddingBottom: 26 - TOOTH_HEIGHT,
    marginVertical: TOOTH_HEIGHT,
    boxShadow: '0 6px 14px rgba(16, 32, 64, 0.10)',
  },
  head: {
    paddingBottom: 22,
  },
  headTotal: {
    marginTop: 10,
  },
  group: {
    paddingTop: 18,
    paddingBottom: 4,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.6,
  },
  details: {
    marginTop: 2,
    marginBottom: 10,
    borderRadius: 14,
    borderCurve: 'continuous',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  detailsRow: {
    justifyContent: 'space-between',
  },
  detailsDivider: {
    borderTopWidth: StyleSheet.hairlineWidth * 2,
  },
  footer: {
    marginTop: 8,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingTop: 18,
  },
  bold: {
    fontWeight: '700',
  },
  help: {
    paddingTop: 10,
  },
  zigzag: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  tooth: {
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
  },
  dashedLine: {
    height: DASH_WIDTH,
  },
  dash: {
    position: 'absolute',
    top: 0,
    width: DASH_LENGTH,
    height: DASH_WIDTH,
  },
  empty: {
    paddingVertical: 12,
  },
  emptyIcon: {
    width: iconTiles.large,
    height: iconTiles.large,
    borderRadius: iconTiles.large / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

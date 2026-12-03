import { iconTiles } from '@/constants/icon-sizes';
import {
  ActionButton,
  AppImage,
  HStack,
  TextButton,
  ThemedNavigationBar,
  ThemedText,
  ThemedView,
  VStack,
  Pressable,
} from '@/components';
import {
  useLedger,
  useLedgerObject,
  useLedgerState,
} from '@/providers/ledger-provider';
import { useReadOnlyGuard } from '@/hooks/use-read-only-guard';
import { type I18n, useI18n } from '@/i18n';
import {
  getAmount,
  getLastAmountBefore,
  getPreviousMonth,
  isMonthKey,
  type MonthKey,
  parseMoney,
} from '@/services/ledger';
import { ServiceIcon } from '@/views';
import { AmountInput } from '@/views/amount/amount-input';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import {
  KeyboardAvoidingView,
  useKeyboardState,
} from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Відступ кнопки від клавіатури, коли вона відкрита
const KEYBOARD_GAP = 12;

// Сума з рахунку за місяць для послуги з режимом 'invoice' (макети 10e–10h).
// Сума ≥ 0: введений 0 — «без платежу цього місяця», порожнє поле — ще не внесено
export default function Amount() {
  const router = useRouter();
  const { objectId, month, serviceId } = useLocalSearchParams<{
    objectId: string;
    month: string;
    serviceId: string;
  }>();
  const ledger = useLedger();
  const state = useLedgerState();
  const isReadOnly = useReadOnlyGuard(useLedgerObject(objectId));
  const i18n = useI18n();
  const { t, format } = i18n;
  const { bottom } = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardState((s) => s.isVisible);
  const service = state.services.find((s) => s.id === serviceId);
  const validMonth = isMonthKey(month) ? month : undefined;
  const saved =
    service && validMonth
      ? getAmount(state, service.id, validMonth)
      : undefined;
  const [value, setValue] = useState(
    saved !== undefined ? format.moneyInput(saved) : '',
  );
  const [isSaving, setSaving] = useState(false);

  if (!service || !validMonth || isReadOnly) return null;

  const isEditing = saved !== undefined;
  const monthName = format.monthFor(validMonth);
  const last = getLastAmountBefore(state, service.id, validMonth);
  const reference = last && toReference(last.month, validMonth, i18n);
  const amount = parseMoney(value);
  const hasAmount = amount !== null;
  const canSave = hasAmount && amount !== saved;
  const hint = hintFor(
    hasAmount ? amount : null,
    last && reference ? { amount: last.amount, ...reference } : undefined,
    monthName,
    i18n,
  );

  const save = async () => {
    if (!hasAmount) return;
    setSaving(true);
    try {
      await ledger.setAmount({
        serviceId: service.id,
        month: validMonth,
        amount,
      });
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const confirmReset = () =>
    Alert.alert(t.amount.resetTitle(monthName), t.amount.resetMessage, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.amount.resetAction,
        style: 'destructive',
        onPress: () => {
          // Спершу назад, щоб екран не встиг перемкнутись на «Додати»
          router.back();
          ledger.resetEntry(service.id, validMonth);
        },
      },
    ]);

  return (
    <ThemedView backgroundColor='bg' style={styles.flex}>
      {/* Лише кнопка «назад»: назва з іконкою послуги — окремим рядком нижче */}
      <ThemedNavigationBar type='short' title='' />
      <HStack spacing={14} align='center' style={styles.header}>
        <ServiceIcon icon={service.icon} size={iconTiles.menu} />
        <VStack spacing={2} style={styles.flex}>
          <ThemedText font='titleSmall' numberOfLines={2}>
            {service.name}
          </ThemedText>
          <ThemedText color='muted' font='bodySmall'>
            {t.amount.subtitle(format.monthTitle(validMonth))}
          </ThemedText>
        </VStack>
      </HStack>

      {/* Клавіатура відкрита весь час: центр з сумою стискається над нею */}
      <KeyboardAvoidingView behavior='padding' style={styles.flex}>
        <VStack style={styles.center} spacing={12}>
          {last && reference && (
            <Pressable
              guarded={false}
              accessibilityRole='button'
              accessibilityLabel={t.amount.useLast(
                reference.label,
                format.money(last.amount),
              )}
              testID='amount.last'
              onPress={() => setValue(format.moneyInput(last.amount))}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <ThemedView
                backgroundColor='surface'
                borderColor='line'
                style={styles.chip}
              >
                <HStack spacing={6} align='center'>
                  <AppImage icon='reset' role='inline' />
                  <ThemedText color='muted' font='bodySmall'>
                    {reference.label}
                  </ThemedText>
                  <ThemedText font='bodySmallStrong'>
                    {format.money(last.amount)}
                  </ThemedText>
                </HStack>
              </ThemedView>
            </Pressable>
          )}
          <AmountInput
            value={value}
            onChangeValue={setValue}
            autoFocus
            accessibilityLabel={t.amount.inputLabel}
            testID='amount.value'
          >
            <ThemedText
              color={hint.color}
              font={hint.font}
              align='center'
              accessibilityLiveRegion='polite'
            >
              {hint.text}
            </ThemedText>
          </AmountInput>
        </VStack>

        <VStack
          spacing={4}
          style={[
            styles.footer,
            {
              paddingBottom: isKeyboardVisible
                ? KEYBOARD_GAP
                : Math.max(bottom, KEYBOARD_GAP),
            },
          ]}
        >
          <ActionButton
            title={isEditing ? t.amount.saveChanges : t.amount.save}
            disabled={!canSave}
            loading={isSaving}
            testID='amount.save'
            onPress={save}
          />
          {isEditing && (
            <TextButton
              title={t.amount.reset}
              disabled={isSaving}
              testID='amount.reset'
              onPress={confirmReset}
            />
          )}
        </VStack>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

type Reference = {
  // Підпис чипа: «Минулого місяця» або «Вересень 2026»
  label: string;
  // «до минулого місяця» / «до суми за вересень»
  diffSuffix: string;
  // «Як минулого місяця» / «Як у вересні»
  sameText: string;
};

// З чим порівнюємо: з попереднім місяцем, а якщо за нього суми немає —
// з останньою внесеною раніше
const toReference = (
  lastMonth: MonthKey,
  month: MonthKey,
  { t, format }: Pick<I18n, 't' | 'format'>,
): Reference => {
  if (lastMonth === getPreviousMonth(month)) {
    return {
      label: t.amount.lastMonth,
      diffSuffix: t.amount.diffLastMonth,
      sameText: t.amount.sameLastMonth,
    };
  }
  const sameYear = lastMonth.slice(0, 4) === month.slice(0, 4);
  const year = sameYear ? '' : ` ${lastMonth.slice(0, 4)}`;
  return {
    label: format.monthTitle(lastMonth),
    diffSuffix: t.amount.diffMonth(`${format.monthFor(lastMonth)}${year}`),
    sameText: t.amount.sameMonth(`${format.monthIn(lastMonth)}${year}`),
  };
};

// Підказка під сумою: порожньо — що вводити, нуль — «без платежу», інакше різниця з попередньою сумою
const hintFor = (
  amount: number | null,
  last: (Reference & { amount: number }) | undefined,
  monthName: string,
  { t, format }: Pick<I18n, 't' | 'format'>,
) => {
  if (amount === null) {
    return {
      text: t.amount.hintEmpty(monthName),
      color: 'muted',
      font: 'bodySmall',
    } as const;
  }
  // Нуль — платежу цього місяця не було: різницю з минулим не показуємо
  if (amount === 0) {
    return {
      text: t.amount.hintZero(monthName),
      color: 'muted',
      font: 'bodySmall',
    } as const;
  }
  if (!last) {
    return {
      text: t.amount.hintAmount(monthName),
      color: 'muted',
      font: 'bodySmall',
    } as const;
  }
  const diff = amount - last.amount;
  if (diff === 0) {
    return { text: last.sameText, color: 'muted', font: 'bodySmall' } as const;
  }
  return {
    text: `${diff > 0 ? '+' : '−'}${format.money(Math.abs(diff))} ${last.diffSuffix}`,
    // Більше — червоним, менше — зеленим
    color: diff > 0 ? 'coralInk' : 'greenInk',
    font: 'bodySmallStrong',
  } as const;
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  chip: {
    height: 36,
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: 18,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 20,
  },
});

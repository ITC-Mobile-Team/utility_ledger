import type { I18n } from '@/i18n';
import type { LedgerService, MonthKey } from '@/services/ledger';
import { Alert } from 'react-native';

// Підтвердження скидання внесеного за місяць значення послуги. Функція поза
// компонентом: тексти й формати мови приходять параметром
export function confirmResetEntry(
  service: Pick<LedgerService, 'name'>,
  month: MonthKey,
  { t, format }: Pick<I18n, 't' | 'format'>,
  onReset: () => void,
) {
  Alert.alert(
    t.month.resetTitle(service.name),
    t.month.resetMessage(format.monthFor(month)),
    [
      { text: t.common.cancel, style: 'cancel' },
      { text: t.month.reset, style: 'destructive', onPress: onReset },
    ],
  );
}

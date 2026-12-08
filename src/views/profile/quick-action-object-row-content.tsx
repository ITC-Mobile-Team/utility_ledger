import { Chevron, HStack, ThemedText, VStack } from '@/components';
import { type I18n, useI18n } from '@/i18n';
import type { LedgerObject } from '@/services/ledger';
import { StyleSheet } from 'react-native';
import { RowIcon } from './row-icon';

// Тег варіанта «Остання додана» в нативному меню (id обʼєкта не буває таким)
export const LAST_ADDED = 'last-added';

export type QuickActionObjectRowProps = {
  // Неархівовані адреси в порядку списку обʼєктів
  objects: LedgerObject[];
  // Вибрана адреса або null — «Остання додана»
  value: string | null;
  onChange: (objectId: string | null) => void;
};

export const getQuickActionObjectLabel = (
  { t }: I18n,
  objects: LedgerObject[],
  value: string | null,
) =>
  objects.find((object) => object.id === value)?.name ??
  t.quickActions.lastAdded;

// Вигляд рядка «Адреса для швидких дій»: значення праворуч і шеврон
// вгору-вниз, як у «Стартова вкладка». Спільний для iOS і Android, де рядок
// стає тригером нативного меню
export function QuickActionObjectRowContent({
  objects,
  value,
}: Pick<QuickActionObjectRowProps, 'objects' | 'value'>) {
  const i18n = useI18n();
  return (
    <HStack align='center' spacing={12} style={styles.row}>
      <RowIcon icon='pin' />
      <VStack spacing={2} style={styles.copy}>
        <ThemedText font='rowTitle'>
          {i18n.t.quickActions.profileRow}
        </ThemedText>
      </VStack>
      <ThemedText style={styles.value} numberOfLines={1}>
        {getQuickActionObjectLabel(i18n, objects, value)}
      </ThemedText>
      <Chevron direction='upDown' />
    </HStack>
  );
}

export const quickActionObjectRowStyles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
  },
});

const styles = StyleSheet.create({
  row: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  copy: {
    flex: 1,
  },
  value: {
    maxWidth: 140,
    fontSize: 15,
  },
});

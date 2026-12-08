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
  width,
}: Pick<QuickActionObjectRowProps, 'objects' | 'value'> & {
  // Явна ширина рядка: у нативному меню iOS вміст міряється без обмеження
  // ширини, тож без неї заголовок не переноситься й шеврон виходить за край
  width?: number;
}) {
  const i18n = useI18n();
  return (
    <HStack
      align='center'
      spacing={12}
      style={[styles.row, width !== undefined && { width }]}
    >
      <RowIcon icon='pin' />
      <VStack spacing={2} style={styles.copy}>
        <ThemedText font='rowTitle' style={styles.title}>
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
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    flexShrink: 1,
  },
  // Значення не стискається: на вузькому екрані переноситься заголовок
  value: {
    flexShrink: 0,
    maxWidth: 130,
    fontSize: 15,
  },
});

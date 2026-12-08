import { ThemedText } from '@/components';
import { useI18n } from '@/i18n';
import { ListRow } from '@/views/objects/list-card';
import { Alert, StyleSheet } from 'react-native';
import {
  getQuickActionObjectLabel,
  type QuickActionObjectRowProps,
} from './quick-action-object-row-content';
import { RowIcon } from './row-icon';

// Запасний варіант для платформ без нативного меню (веб)
export function QuickActionObjectRow({
  objects,
  value,
  onChange,
}: QuickActionObjectRowProps) {
  const i18n = useI18n();
  const { t } = i18n;
  return (
    <ListRow
      leading={<RowIcon icon='pin' />}
      trailing={
        <ThemedText style={styles.value} numberOfLines={1}>
          {getQuickActionObjectLabel(i18n, objects, value)}
        </ThemedText>
      }
      showsChevron={false}
      testID='profile.quickActionObject'
      onPress={() =>
        Alert.alert(t.quickActions.profileRow, undefined, [
          { text: t.quickActions.lastAdded, onPress: () => onChange(null) },
          ...objects.map((object) => ({
            text: object.name,
            onPress: () => onChange(object.id),
          })),
        ])
      }
    >
      <ThemedText font='rowTitle'>{t.quickActions.profileRow}</ThemedText>
    </ListRow>
  );
}

const styles = StyleSheet.create({
  value: {
    maxWidth: 140,
    fontSize: 15,
  },
});

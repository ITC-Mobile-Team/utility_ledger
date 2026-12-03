import { ThemedText } from '@/components';
import { useI18n } from '@/i18n';
import { START_TABS } from '@/services/preferences';
import { ListRow } from '@/views/objects/list-card';
import { Alert, StyleSheet } from 'react-native';
import { RowIcon } from './row-icon';
import type { StartTabRowProps } from './start-tab-row-content';

// Запасний варіант для платформ без нативного меню (веб)
export function StartTabRow({ value, onChange }: StartTabRowProps) {
  const { t } = useI18n();
  return (
    <ListRow
      leading={<RowIcon icon='house' />}
      trailing={<ThemedText style={styles.value}>{t.tabs[value]}</ThemedText>}
      showsChevron={false}
      testID='profile.startTab'
      onPress={() =>
        Alert.alert(
          t.startTab.title,
          undefined,
          START_TABS.map((tab) => ({
            text: t.tabs[tab],
            onPress: () => onChange(tab),
          })),
        )
      }
    >
      <ThemedText font='rowTitle'>{t.startTab.title}</ThemedText>
    </ListRow>
  );
}

const styles = StyleSheet.create({
  value: {
    maxWidth: 140,
    fontSize: 15,
  },
});

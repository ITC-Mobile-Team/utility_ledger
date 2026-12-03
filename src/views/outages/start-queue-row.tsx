import { ThemedText } from '@/components';
import { useI18n } from '@/i18n';
import { ListRow } from '@/views/objects/list-card';
import { Alert, StyleSheet } from 'react-native';
import {
  getQueueLabel,
  getStartQueueLabel,
  type StartQueueRowProps,
} from './start-queue-row-content';

// Запасний варіант для платформ без нативного меню (веб)
export function StartQueueRow({ queues, value, onChange }: StartQueueRowProps) {
  const { t } = useI18n();
  return (
    <ListRow
      trailing={
        <ThemedText style={styles.value}>
          {getStartQueueLabel(queues, value, t)}
        </ThemedText>
      }
      showsChevron={false}
      testID='outageSettings.startQueue'
      onPress={() =>
        Alert.alert(
          t.outages.startQueue,
          undefined,
          queues.map((queue) => ({
            text: getQueueLabel(queue, t),
            onPress: () => onChange(queue.id),
          })),
        )
      }
    >
      <ThemedText font='rowTitle'>{t.outages.startQueue}</ThemedText>
    </ListRow>
  );
}

const styles = StyleSheet.create({
  value: {
    maxWidth: 150,
    fontSize: 15,
  },
});

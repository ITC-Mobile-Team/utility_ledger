import { Chevron, HStack, ThemedText, VStack } from '@/components';
import { useI18n, type Translations } from '@/i18n';
import type { QueueId, QueueSettings } from '@/services/outages';
import { StyleSheet } from 'react-native';

export type StartQueueRowProps = {
  queues: QueueSettings[];
  value: QueueId;
  onChange: (next: QueueId) => void;
};

// Назва черги в меню й рядку: власна назва, якщо задана, інакше «Черга 1.1»
export const getQueueLabel = (queue: QueueSettings, t: Translations) =>
  queue.name?.trim()
    ? `${queue.id} · ${queue.name.trim()}`
    : t.outages.queue(queue.id);

export const getStartQueueLabel = (
  queues: QueueSettings[],
  value: QueueId,
  t: Translations,
) => {
  const queue = queues.find((item) => item.id === value);
  return queue ? getQueueLabel(queue, t) : t.outages.queue(value);
};

// Вигляд рядка «Стартова черга»: значення праворуч і шеврон вгору-вниз, що
// натякає на меню. Спільний для iOS і Android, де рядок — тригер меню
export function StartQueueRowContent({
  queues,
  value,
}: Pick<StartQueueRowProps, 'queues' | 'value'>) {
  const { t } = useI18n();
  return (
    <HStack align='center' spacing={12} style={styles.row}>
      <VStack spacing={2} style={styles.copy}>
        <ThemedText font='rowTitle'>{t.outages.startQueue}</ThemedText>
        <ThemedText color='muted' font='caption'>
          {t.outages.startQueueHint}
        </ThemedText>
      </VStack>
      <ThemedText style={styles.value} numberOfLines={1}>
        {getStartQueueLabel(queues, value, t)}
      </ThemedText>
      <Chevron direction='upDown' />
    </HStack>
  );
}

export const startQueueRowStyles = StyleSheet.create({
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
    maxWidth: 150,
    fontSize: 15,
  },
});

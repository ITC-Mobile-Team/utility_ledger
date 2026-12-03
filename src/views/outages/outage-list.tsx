import { ThemedText, ThemedView } from '@/components';
import { type I18n, useI18n } from '@/i18n';
import { formatTime, type OutageInterval } from '@/services/outages';
import { ListCard, ListRow } from '@/views/objects';
import { StyleSheet, View } from 'react-native';

type OutageListProps = {
  intervals: OutageInterval[];
  // Хвилини від початку доби; лише для сьогоднішнього дня
  nowMinutes?: number;
};

const describe = (
  { start, end, switchEnd }: OutageInterval,
  { t, format }: I18n,
) => {
  const duration = t.outages.durationOff(format.duration(end - start));
  return switchEnd > end
    ? `${duration} · ${t.outages.switchUntil(formatTime(switchEnd))}`
    : duration;
};

// Список вимкнень дня з позначкою «Зараз» / «Минуло» / «через …»
export function OutageList({ intervals, nowMinutes }: OutageListProps) {
  const i18n = useI18n();
  const { t, format } = i18n;
  return (
    <ListCard>
      {intervals.map((interval) => {
        const hasNow = nowMinutes !== undefined;
        const isNow =
          hasNow &&
          nowMinutes >= interval.start &&
          nowMinutes < interval.switchEnd;
        const isPast = hasNow && nowMinutes >= interval.switchEnd;
        return (
          <View key={interval.start} style={isPast && styles.past}>
            <ListRow
              showsChevron={false}
              leading={
                <ThemedView
                  backgroundColor={isNow ? 'coral' : 'powerOff'}
                  style={styles.dot}
                />
              }
              trailing={
                isNow ? (
                  <ThemedView backgroundColor='coral' style={styles.nowTag}>
                    <ThemedText font='status' color='onPrimary'>
                      {t.outages.now}
                    </ThemedText>
                  </ThemedView>
                ) : hasNow ? (
                  <ThemedText font='status' color='muted'>
                    {isPast
                      ? t.outages.past
                      : t.outages.inDuration(
                          format.duration(interval.start - nowMinutes),
                        )}
                  </ThemedText>
                ) : undefined
              }
            >
              <ThemedText font='rowTitle'>
                {formatTime(interval.start)} – {formatTime(interval.end)}
              </ThemedText>
              <ThemedText font='caption' color='muted'>
                {describe(interval, i18n)}
              </ThemedText>
            </ListRow>
          </View>
        );
      })}
    </ListCard>
  );
}

const styles = StyleSheet.create({
  past: {
    opacity: 0.45,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  nowTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
});

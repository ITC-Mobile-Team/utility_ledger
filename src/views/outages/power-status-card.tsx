import { iconTiles } from '@/constants/icon-sizes';
import { AppImage, ThemedText, ThemedView, VStack, HStack } from '@/components';
import { type I18n, useI18n } from '@/i18n';
import {
  formatTime,
  type PowerStatus,
  type ZonedNow,
} from '@/services/outages';
import { StyleSheet } from 'react-native';

type PowerStatusCardProps = {
  status: PowerStatus;
  now: ZonedNow;
};

const describe = (
  status: PowerStatus,
  { date: today, minutes: now }: ZonedNow,
  { t, format }: I18n,
) => {
  const text = t.outages;
  switch (status.kind) {
    case 'off': {
      const { end, switchEnd } = status.interval;
      const until =
        switchEnd > end
          ? text.onBetween(formatTime(end), formatTime(switchEnd))
          : text.onAt(formatTime(end));
      return {
        title: text.powerOff,
        subtitle: `${until} · ${text.inDuration(format.duration(end - now))}`,
      };
    }
    case 'switching':
      return {
        title: text.switchingTitle,
        subtitle: text.switchingSubtitle(formatTime(status.interval.switchEnd)),
      };
    case 'on': {
      if (!status.next) {
        return { title: text.powerOn, subtitle: text.noUpcoming };
      }
      const { date, interval } = status.next;
      const start = formatTime(interval.start);
      return date === today
        ? {
            title: text.powerOn,
            subtitle: text.offIn(start, format.duration(interval.start - now)),
          }
        : {
            title: text.powerOn,
            subtitle: text.nextTomorrow(start),
          };
    }
  }
};

// Велика картка «що зараз»: жовта, коли світло є, темна — коли немає
export function PowerStatusCard({ status, now }: PowerStatusCardProps) {
  const i18n = useI18n();
  const isOff = status.kind !== 'on';
  const { title, subtitle } = describe(status, now, i18n);
  return (
    <ThemedView
      backgroundColor={isOff ? 'powerOff' : 'powerOnSoft'}
      accessibilityRole='summary'
      accessibilityLiveRegion='polite'
      style={styles.card}
    >
      <HStack align='center' spacing={14}>
        <ThemedView
          backgroundColor={isOff ? 'powerOff' : 'powerOn'}
          style={[styles.icon, isOff && styles.iconOff]}
        >
          <AppImage
            icon={isOff ? 'bulbOff' : 'bulb'}
            container={iconTiles.large}
          />
        </ThemedView>
        <VStack spacing={2} style={styles.copy}>
          <ThemedText
            font='headline'
            color={isOff ? 'powerOffInk' : 'ink'}
            style={styles.title}
          >
            {title}
          </ThemedText>
          <ThemedText
            font='bodySmall'
            color={isOff ? 'powerOffInk' : 'ink'}
            style={styles.subtitle}
          >
            {subtitle}
          </ThemedText>
        </VStack>
      </HStack>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderCurve: 'continuous',
    padding: 18,
  },
  icon: {
    width: iconTiles.large,
    height: iconTiles.large,
    borderRadius: iconTiles.large / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOff: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  copy: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
  },
  subtitle: {
    opacity: 0.85,
  },
});

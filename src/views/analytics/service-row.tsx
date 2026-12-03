import { ThemedText, VStack } from '@/components';
import { iconTiles } from '@/constants/icon-sizes';
import { type I18n, useI18n } from '@/i18n';
import type { AnalyticsServiceTotal } from '@/services/analytics';
import { StyleSheet } from 'react-native';
import { ListRow } from '../objects/list-card';
import { ServiceIcon } from '../objects/service-icon';

type AnalyticsServiceRowProps = {
  item: AnalyticsServiceTotal;
  variant: 'list' | 'details';
  index: number;
  onPress?: () => void;
};

const subtitle = (
  item: AnalyticsServiceTotal,
  variant: 'list' | 'details',
  { t, format, separators }: I18n,
) => {
  const { plural } = t.format;
  const parts: string[] = [];
  if (item.addressCount > 1) {
    parts.push(`${item.addressCount} ${plural.address(item.addressCount)}`);
  }
  if (variant === 'details' && item.consumption) {
    const { value, unit, fractionDigits } = item.consumption;
    // Без хвостових нулів: «38 м³», «1 520 кВт·год», «12,5 м³»
    const raw = format.reading(value, fractionDigits);
    const { decimal } = separators;
    const trimmed = raw.includes(decimal) ? raw.replace(/0+$/, '') : raw;
    const text = trimmed.endsWith(decimal) ? trimmed.slice(0, -1) : trimmed;
    parts.push(`${text} ${unit}`);
  }
  parts.push(`${item.recordCount} ${plural.record(item.recordCount)}`);
  return parts.join(' · ');
};

// Рядок послуги: сума за період і частка від загальної
export function AnalyticsServiceRow({
  item,
  variant,
  index,
  onPress,
}: AnalyticsServiceRowProps) {
  const i18n = useI18n();
  return (
    <ListRow
      testID={
        variant === 'list'
          ? `analytics.service.${index}`
          : `analytics.details.service.${index}`
      }
      showsChevron={false}
      leading={<ServiceIcon icon={item.icon} size={iconTiles.menu} />}
      trailing={
        <VStack spacing={2} style={styles.trailing}>
          <ThemedText font='rowTitle'>
            {i18n.format.money(item.amount)}
          </ThemedText>
          <ThemedText color='muted' font='caption'>
            {`${item.percent}%`}
          </ThemedText>
        </VStack>
      }
      onPress={onPress}
    >
      <ThemedText font='rowTitle' numberOfLines={1}>
        {item.name}
      </ThemedText>
      <ThemedText color='muted' font='caption' numberOfLines={1}>
        {subtitle(item, variant, i18n)}
      </ThemedText>
    </ListRow>
  );
}

const styles = StyleSheet.create({
  trailing: {
    alignItems: 'flex-end',
  },
});

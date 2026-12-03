import {
  AppImage,
  HStack,
  ThemedText,
  ThemedView,
  VStack,
  Pressable,
} from '@/components';
import { cities } from '@/constants/cities';
import { typography } from '@/constants/typography';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { matchesCityQuery, useI18n } from '@/i18n';
import type { City } from '@/services/ledger';
import { useState } from 'react';
import { FlatList, StyleSheet, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet } from './bottom-sheet';

type CityPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (city: City) => void;
};

export function CityPickerSheet({
  visible,
  onClose,
  onSelect,
}: CityPickerSheetProps) {
  const [query, setQuery] = useState('');
  const ink = useThemeColor('ink');
  const placeholder = useThemeColor('placeholder');
  const { bottom } = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const { t, format } = useI18n();
  // Пошук обома мовами; вибране місто зберігається українською (FR-004a)
  const filtered = cities.filter((city) => matchesCityQuery(city, query));

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      dragByGrabberOnly
      style={styles.sheet}
    >
      <VStack spacing={2}>
        <ThemedText font='dialogTitle'>{t.objects.cityPicker.title}</ThemedText>
        <ThemedText color='muted' font='caption'>
          {t.objects.cityPicker.subtitle}
        </ThemedText>
      </VStack>

      <ThemedView backgroundColor='surface2' style={styles.search}>
        <HStack align='center' spacing={8}>
          <AppImage icon='search' role='inline' />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.objects.cityPicker.search}
            testID='cityPicker.search'
            placeholderTextColor={placeholder}
            autoCorrect={false}
            style={[typography.bodyLarge, styles.input, { color: ink }]}
          />
        </HStack>
      </ThemedView>

      <ThemedView backgroundColor='surface2' style={styles.list}>
        <FlatList
          data={filtered}
          showsVerticalScrollIndicator={false}
          keyExtractor={(city) => `${city.name}-${city.region}`}
          keyboardShouldPersistTaps='handled'
          keyboardDismissMode='on-drag'
          // список доходить до низу шторки, а останній рядок
          // прокручується до safe area або до верху клавіатури
          contentContainerStyle={{
            paddingBottom: keyboardHeight > 0 ? keyboardHeight : bottom,
          }}
          ItemSeparatorComponent={() => (
            <ThemedView backgroundColor='line' style={styles.divider} />
          )}
          ListEmptyComponent={
            <ThemedText color='muted' style={styles.row}>
              {t.objects.cityPicker.notFound}
            </ThemedText>
          }
          renderItem={({ item }) => {
            const label = format.city(item);
            return (
              <Pressable
                onPress={() => {
                  // Лише українські name/region, без англійських полів списку
                  onSelect({ name: item.name, region: item.region });
                  setQuery('');
                }}
                style={(state) => [styles.row, state.pressed && styles.pressed]}
              >
                <ThemedText font='rowTitle'>{label.name}</ThemedText>
                <ThemedText color='muted' font='caption'>
                  {label.region}
                </ThemedText>
              </Pressable>
            );
          }}
        />
      </ThemedView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    height: '75%',
    paddingBottom: 0,
  },
  search: {
    borderRadius: 14,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    padding: 0,
  },
  list: {
    flex: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
  },
  row: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 2,
  },
  pressed: {
    opacity: 0.6,
  },
});

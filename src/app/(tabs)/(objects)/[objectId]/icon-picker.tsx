import {
  ActionButton,
  EmojiGlyph,
  HStack,
  ThemedText,
  ThemedView,
  VStack,
  Pressable,
} from '@/components';
import { glyphSizeFor, iconTiles } from '@/constants/icon-sizes';
import { serviceIconSections } from '@/constants/service-icons';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { useI18n } from '@/i18n';
import { FormFooter, ServiceIcon } from '@/views';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function IconPicker() {
  const router = useRouter();
  const { objectId, serviceId, icon, serviceName } = useLocalSearchParams<{
    objectId: string;
    serviceId?: string;
    icon: string;
    serviceName?: string;
  }>();
  // Вибір тримаємо локально, щоб «назад» не змінював іконку у формі
  const [selected, setSelected] = useState(icon);
  const coral = useThemeColor('coral');
  const { top } = useSafeAreaInsets();
  const { t, language } = useI18n();
  const text = t.services.iconPicker;

  // Повертаємось до форми й передаємо обрану іконку параметром
  const select = () => {
    router.dismissTo({
      pathname: '/[objectId]/service-form',
      params: { objectId, ...(serviceId && { serviceId }), icon: selected },
    });
  };

  return (
    <ThemedView
      backgroundColor='bg'
      style={[styles.screen, { paddingTop: top }]}
    >
      <Pressable
        onPress={() => router.back()}
        style={styles.back}
        accessibilityLabel={t.common.back}
      >
        <Image
          source={require('@/assets/images/icons/arrow-back.svg')}
          contentFit='contain'
          tintColor={coral}
          style={styles.backIcon}
        />
      </Pressable>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HStack spacing={16} align='center'>
          <ServiceIcon icon={selected} size={64} />
          <VStack spacing={4} style={styles.flex}>
            <ThemedText font='title'>{text.title}</ThemedText>
            <ThemedText color='muted' font='caption'>
              {text.subtitle(serviceName || text.defaultName)}
            </ThemedText>
          </VStack>
        </HStack>

        {serviceIconSections.map((section) => (
          <VStack key={section.id} spacing={10}>
            <ThemedText color='muted' font='overline'>
              {t.services.iconSections[section.id].toLocaleUpperCase(language)}
            </ThemedText>
            <HStack spacing={10} style={styles.grid}>
              {section.icons.map((icon) => {
                const isSelected = icon === selected;
                return (
                  <Pressable
                    guarded={false}
                    key={icon}
                    onPress={() => setSelected(icon)}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <ThemedView
                      backgroundColor={isSelected ? 'blueSoft' : 'surface'}
                      borderColor={isSelected ? 'blue' : 'surface'}
                      style={styles.cell}
                    >
                      <EmojiGlyph
                        emoji={icon}
                        size={glyphSizeFor(iconTiles.large)}
                      />
                    </ThemedView>
                  </Pressable>
                );
              })}
            </HStack>
          </VStack>
        ))}
      </ScrollView>

      <FormFooter>
        <ActionButton title={text.select} onPress={select} />
      </FormFooter>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  back: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingStart: 10,
  },
  backIcon: {
    width: 22,
    height: 22,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 24,
  },
  flex: {
    flex: 1,
  },
  grid: {
    flexWrap: 'wrap',
  },
  cell: {
    width: iconTiles.large,
    height: iconTiles.large,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

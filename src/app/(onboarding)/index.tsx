import {
  ActionButton,
  HStack,
  NavigationBarBackground,
  type NavigationBarType,
  ScreenView,
  Spacer,
  ThemedText,
  TransparentActionButton,
  VStack,
} from '@/components';
import { type Translations, useI18n } from '@/i18n';
import { useOnboarding } from '@/providers/onboarding-provider';
import {
  AddressesIllustration,
  AnalyticsIllustration,
  PageIndicator,
  ReadingsIllustration,
} from '@/views/onboarding';
import { type ReactElement, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { Carousel, type CarouselRef } from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type OnboardingPage = {
  // Ключ текстів сторінки в t.onboarding.pages
  key: keyof Translations['onboarding']['pages'];
  background: Exclude<NavigationBarType, 'transparent'>;
  illustration: ReactElement;
};

const pages: OnboardingPage[] = [
  {
    key: 'addresses',
    background: 'blue',
    illustration: <AddressesIllustration />,
  },
  {
    key: 'readings',
    background: 'blue',
    illustration: <ReadingsIllustration />,
  },
  {
    key: 'analytics',
    background: 'green',
    illustration: <AnalyticsIllustration />,
  },
];

// Пропорції шапки з макета: 500 з 874
const headerRatio = 500 / 874;

const PageView = ({
  page,
  headerHeight,
}: {
  page: OnboardingPage;
  headerHeight: number;
}) => {
  const { t } = useI18n();
  const text = t.onboarding.pages[page.key];
  return (
    <VStack filled>
      <View style={[styles.header, { height: headerHeight }]}>
        <NavigationBarBackground
          type={page.background}
          style={StyleSheet.absoluteFill}
        />
        {page.illustration}
      </View>

      <VStack spacing={12} style={styles.text}>
        <ThemedText font='onboardingTitle'>{text.title}</ThemedText>
        <ThemedText color='muted'>{text.subtitle}</ThemedText>
      </VStack>
    </VStack>
  );
};

export default function Onboarding() {
  const { height: screenHeight } = useWindowDimensions();
  const { top: safeAreaTopInset } = useSafeAreaInsets();
  const { completeOnboarding } = useOnboarding();
  const { t } = useI18n();
  const headerHeight = screenHeight * headerRatio;
  const ref = useRef<CarouselRef>(null);
  const progress = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const isLast = index === pages.length - 1;

  const onNext = () => {
    if (isLast) {
      completeOnboarding();
    } else {
      ref.current?.next();
    }
  };

  return (
    <ScreenView
      edges={['bottom']}
      backgroundColor='surface'
      contentInsets={{ bottom: 8 }}
    >
      <VStack filled>
        <Carousel
          ref={ref}
          data={pages}
          loop={false}
          progress={progress}
          onSnapToItem={setIndex}
          style={styles.carousel}
          renderItem={({ item }) => (
            <PageView page={item} headerHeight={headerHeight} />
          )}
        />

        <View style={styles.footer}>
          <ActionButton
            title={isLast ? t.onboarding.start : t.onboarding.next}
            testID='onboarding.next'
            onPress={onNext}
          />
        </View>

        <HStack
          align='center'
          pointerEvents='box-none'
          style={[styles.topBar, { top: safeAreaTopInset }]}
        >
          <ThemedText color='onPrimary' font='segment' style={styles.counter}>
            {t.onboarding.counter(index + 1, pages.length)}
          </ThemedText>
          <Spacer />
          <TransparentActionButton
            title={t.onboarding.skip}
            testID='onboarding.skip'
            onPress={completeOnboarding}
          />
        </HStack>

        <View
          pointerEvents='none'
          style={[styles.indicator, { top: headerHeight + 28 }]}
        >
          <PageIndicator count={pages.length} progress={progress} />
        </View>
      </VStack>
    </ScreenView>
  );
}

const styles = StyleSheet.create({
  carousel: {
    flex: 1,
  },
  header: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  text: {
    // 28 відступ + 24 індикатор + 12 проміжок до заголовка
    paddingTop: 64,
    paddingHorizontal: 24,
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  topBar: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  counter: {
    opacity: 0.85,
  },
  indicator: {
    position: 'absolute',
    left: 24,
  },
});

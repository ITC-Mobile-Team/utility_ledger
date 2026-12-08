import { Platform } from 'react-native';
import { useSegments } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { useOpenStartTab } from '@/hooks/use-open-start-tab';
import { useQuickActionNavigation } from '@/hooks/use-quick-action-navigation';
import { useI18n } from '@/i18n';

export default function TabsLayout() {
  useOpenStartTab();
  // Після стартової вкладки: та пропускає перехід, якщо є швидка дія
  useQuickActionNavigation();
  const { t } = useI18n();
  const segments = useSegments();
  // Таб-бар видно лише на кореневих екранах табів: усе, що відкрито
  // всередині «Обʼєктів», «Світла», «Аналітики» і «Профілю», показується без нього
  const isTabBarHidden =
    (segments[1] === '(objects)' ||
      segments[1] === '(outages)' ||
      segments[1] === 'profile' ||
      segments[1] === 'analytics') &&
    segments.length > 2;
  // На iOS таб-бар сам підміняє contentInsetAdjustmentBehavior першого
  // скролу на 'automatic' і додає відступ під safe area. NavigationView лежить
  // під навбаром-накладкою й рахує відступи сам, тож автоматику вимикаємо.
  // На Android автоматика — це SafeAreaView над таб-баром, її лишаємо
  const ownsInsets = Platform.OS === 'ios';
  const tabInk = useThemeColor('tabInk');
  const objectsColor = useThemeColor('blue');
  const outagesColor = useThemeColor('powerOnInk');
  const analyticsColor = useThemeColor('greenInk');
  const profileColor = useThemeColor('purpleInk');
  // Android: таб-бар у кольорах дизайн-системи, а не Material за замовчуванням
  // (на iOS фон малює система — Liquid Glass, тож лише Android)
  const isAndroid = Platform.OS === 'android';
  const tabBarBg = useThemeColor('surface');
  const ripple = useThemeColor('line');
  const objectsIndicator = useThemeColor('blueSoft');
  const outagesIndicator = useThemeColor('powerOnSoft');
  const analyticsIndicator = useThemeColor('greenSoft');
  const profileIndicator = useThemeColor('purpleSoft');

  return (
    <NativeTabs
      hidden={isTabBarHidden}
      iconColor={tabInk}
      labelStyle={{ color: tabInk }}
      backgroundColor={isAndroid ? tabBarBg : undefined}
      rippleColor={ripple}
      labelVisibilityMode='labeled'
    >
      <NativeTabs.Trigger
        name='(objects)'
        disableAutomaticContentInsets={ownsInsets}
        indicatorColor={objectsIndicator}
      >
        <NativeTabs.Trigger.Label selectedStyle={{ color: objectsColor }}>
          {t.tabs.objects}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf='building'
          md='apartment'
          selectedColor={objectsColor}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name='(outages)'
        disableAutomaticContentInsets={ownsInsets}
        indicatorColor={outagesIndicator}
      >
        <NativeTabs.Trigger.Label selectedStyle={{ color: outagesColor }}>
          {t.tabs.outages}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf='lightbulb'
          md='lightbulb'
          selectedColor={outagesColor}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name='analytics'
        disableAutomaticContentInsets={ownsInsets}
        indicatorColor={analyticsIndicator}
      >
        <NativeTabs.Trigger.Label selectedStyle={{ color: analyticsColor }}>
          {t.tabs.analytics}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf='chart.xyaxis.line'
          md='show_chart'
          selectedColor={analyticsColor}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name='profile'
        disableAutomaticContentInsets={ownsInsets}
        indicatorColor={profileIndicator}
      >
        <NativeTabs.Trigger.Label selectedStyle={{ color: profileColor }}>
          {t.tabs.profile}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf='person.crop.circle'
          md='person'
          selectedColor={profileColor}
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

import { NavigationView, VStack } from '@/components';
import { useI18n } from '@/i18n';
import { usePreferences } from '@/providers/preferences-provider';
import { THEME_PREFERENCES } from '@/services/preferences';
import { ThemeOptionCard } from '@/views/profile';

// Вибір теми застосунку. Дотик застосовує тему одразу й лишає на екрані:
// результат видно відразу, «Назад» повертає в профіль
// (docs/patterns/pickers.md, «Налаштування з миттєвим застосуванням»)
export default function ThemeScreen() {
  const { theme, setTheme } = usePreferences();
  const { t } = useI18n();

  return (
    <NavigationView
      title={t.theme.title}
      subtitle={t.theme.subtitle}
      barType='purple'
      testID='theme.screen'
      contentInsets={{ bottom: 32 }}
    >
      <VStack spacing={14} accessibilityRole='radiogroup'>
        {THEME_PREFERENCES.map((value) => (
          <ThemeOptionCard
            key={value}
            value={value}
            selected={theme === value}
            onSelect={setTheme}
          />
        ))}
      </VStack>
    </NavigationView>
  );
}

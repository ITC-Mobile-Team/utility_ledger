import { NavigationView, VStack } from '@/components';
import { useI18n } from '@/i18n';
import { usePreferences } from '@/providers/preferences-provider';
import { LANGUAGE_PREFERENCES } from '@/services/preferences';
import { LanguageOptionCard } from '@/views/profile';

// Вибір мови застосунку. Дотик застосовує мову одразу (тексти всього
// застосунку змінюються без перезапуску) і лишає на екрані, як «Тема»
// (docs/patterns/pickers.md, docs/patterns/localization.md)
export default function LanguageScreen() {
  const { t } = useI18n();
  const { languagePreference, setLanguagePreference } = usePreferences();

  return (
    <NavigationView
      title={t.language.title}
      subtitle={t.language.subtitle}
      barType='purple'
      testID='language.screen'
      contentInsets={{ bottom: 32 }}
    >
      <VStack spacing={10} accessibilityRole='radiogroup'>
        {LANGUAGE_PREFERENCES.map((value) => (
          <LanguageOptionCard
            key={value}
            value={value}
            selected={languagePreference === value}
            onSelect={setLanguagePreference}
          />
        ))}
      </VStack>
    </NavigationView>
  );
}

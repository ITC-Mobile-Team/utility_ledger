import { Pressable, RadioCard } from '@/components';
import { useI18n } from '@/i18n';
import { usePreferences } from '@/providers/preferences-provider';
import {
  LANGUAGE_ALT_NAMES,
  LANGUAGE_NAMES,
  type LanguagePreference,
} from '@/services/preferences';

type LanguageOptionCardProps = {
  value: LanguagePreference;
  selected: boolean;
  onSelect: (value: LanguagePreference) => void;
};

// Варіант на екрані «Мова». «Українська» і «English» завжди підписані своєю
// мовою, щоб людина знайшла свою, навіть не розуміючи поточної; під ними —
// назва іншою мовою. «Як у системі» — мовою інтерфейсу з поточною мовою
// пристрою в підписі (docs/patterns/pickers.md)
export function LanguageOptionCard({
  value,
  selected,
  onSelect,
}: LanguageOptionCardProps) {
  const { t } = useI18n();
  const { deviceLanguage } = usePreferences();
  const title = value === 'system' ? t.language.system : LANGUAGE_NAMES[value];
  const subtitle =
    value === 'system'
      ? t.language.systemHint(t.language.names[deviceLanguage])
      : LANGUAGE_ALT_NAMES[value];

  return (
    <Pressable
      // Локальний вибір, який нормально тапати часто (docs/patterns/buttons.md)
      guarded={false}
      accessibilityRole='radio'
      accessibilityState={{ checked: selected }}
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      onPress={() => onSelect(value)}
      testID={`language.option.${value}`}
    >
      <RadioCard title={title} subtitle={subtitle} isSelected={selected} />
    </Pressable>
  );
}

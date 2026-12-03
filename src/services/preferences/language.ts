import type { AppLanguage } from '@/i18n/types';

// Вибір на екрані «Мова»: «Як у системі» іде за мовою пристрою
export type LanguagePreference = 'system' | AppLanguage;

export const LANGUAGE_KEY = 'languagePreference';

// Порядок варіантів на екрані «Мова»
export const LANGUAGE_PREFERENCES: readonly LanguagePreference[] = [
  'system',
  'uk',
  'en',
];

export const DEFAULT_LANGUAGE: LanguagePreference = 'system';

// Назва мови її ж мовою: варіанти на екрані «Мова» не перекладаються, щоб
// людина знайшла свою мову, навіть не розуміючи поточної
export const LANGUAGE_NAMES: Record<AppLanguage, string> = {
  uk: 'Українська',
  en: 'English',
};

// Підпис під варіантом — назва тієї ж мови іншою мовою, теж не перекладається
export const LANGUAGE_ALT_NAMES: Record<AppLanguage, string> = {
  uk: 'Ukrainian',
  en: 'Англійська',
};

// Невідоме, пошкоджене чи відсутнє значення читається як «Як у системі»
export function parseLanguagePreference(
  value: string | null,
): LanguagePreference {
  return (
    LANGUAGE_PREFERENCES.find((item) => item === value) ?? DEFAULT_LANGUAGE
  );
}

// Явний вибір перекриває мову пристрою (data-model «AppLanguage»)
export function resolveLanguage(
  preference: LanguagePreference,
  deviceLanguage: AppLanguage,
): AppLanguage {
  return preference === 'system' ? deviceLanguage : preference;
}

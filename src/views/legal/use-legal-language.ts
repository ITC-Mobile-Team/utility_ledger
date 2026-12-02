import { useState } from 'react';
import type { LegalLanguage } from '@/constants/legal';

// Основна мова пристрою (код без регіону) або null, якщо її не вдалося визначити.
// expo-localization підключається ліниво: у збірці без цього нативного модуля
// статичний імпорт кидає «Cannot find native module 'ExpoLocalization'» ще під
// час завантаження маршрутів і кладе весь застосунок, а не лише екран документа.
function deviceLanguageCode(): string | null {
  try {
    const localization =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('expo-localization') as typeof import('expo-localization');
    return localization.getLocales()[0]?.languageCode ?? null;
  } catch (error) {
    if (__DEV__) {
      console.warn(
        'expo-localization недоступний — потрібна нова development build; документ англійською',
        error,
      );
    }
    return null;
  }
}

// Мова опублікованого документа — за основною мовою пристрою: українська →
// українська версія сайту, будь-яка інша (або невідома) → англійська. Інтерфейс
// екрана лишається українським. Обчислюється один раз при відкритті екрана: на
// iOS getLocales() не змінюється, поки застосунок працює.
// Контракт — specs/016-legal-pages-english/contracts/app-language.md
export function useLegalLanguage(): LegalLanguage {
  const [language] = useState<LegalLanguage>(() =>
    deviceLanguageCode() === 'uk' ? 'uk' : 'en',
  );
  return language;
}

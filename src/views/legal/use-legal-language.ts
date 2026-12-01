import { useState } from 'react';
import { getLocales } from 'expo-localization';
import type { LegalLanguage } from '@/constants/legal';

// Мова опублікованого документа — за основною мовою пристрою: українська →
// українська версія сайту, будь-яка інша → англійська. Інтерфейс екрана
// лишається українським. Обчислюється один раз при відкритті екрана: на iOS
// getLocales() не змінюється, поки застосунок працює.
// Контракт — specs/016-legal-pages-english/contracts/app-language.md
export function useLegalLanguage(): LegalLanguage {
  const [language] = useState<LegalLanguage>(() =>
    getLocales()[0]?.languageCode === 'uk' ? 'uk' : 'en',
  );
  return language;
}

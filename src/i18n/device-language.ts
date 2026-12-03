import type { AppLanguage } from './types';

// Мова пристрою для режиму «Як у системі»: основна мова системи `uk` →
// українська, `en` → англійська, будь-яка інша або невідома → англійська
// (FR-005). Регіон ігнорується (`uk-UA` → `uk`).
// expo-localization підключається ліниво: у збірці без цього нативного модуля
// статичний імпорт кидає «Cannot find native module 'ExpoLocalization'» ще під
// час завантаження маршрутів і кладе весь застосунок. На iOS getLocales() не
// змінюється, поки застосунок працює (зміна мови системи його перезапускає),
// на Android — змінюється, тож провайдер перечитує мову на AppState «active»
export function getDeviceLanguage(): AppLanguage {
  try {
    const localization =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('expo-localization') as typeof import('expo-localization');
    return localization.getLocales()[0]?.languageCode === 'uk' ? 'uk' : 'en';
  } catch (error) {
    if (__DEV__) {
      console.warn(
        'expo-localization недоступний — потрібна нова development build; мова англійська',
        error,
      );
    }
    return 'en';
  }
}

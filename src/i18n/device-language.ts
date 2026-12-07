import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import type { AppLanguage } from './types';

// Мова пристрою для режиму «Як у системі»: основна мова системи `uk` →
// українська, `en` → англійська, будь-яка інша або невідома → англійська
// (FR-005). Регіон ігнорується (`uk-UA` → `uk`).
// expo-localization підключається ліниво й лише тоді, коли його нативний модуль
// є в збірці: статичний імпорт у збірці без модуля кидає «Cannot find native
// module 'ExpoLocalization'» ще під час завантаження маршрутів, а помилку з
// лінивого require Metro передає в ErrorUtils.reportFatalError навіть
// усередині try/catch (червоний екран у dev, падіння в release). На iOS
// getLocales() не змінюється, поки застосунок працює (зміна мови системи його
// перезапускає), на Android — змінюється, тож провайдер перечитує мову на
// AppState «active»
export function getDeviceLanguage(): AppLanguage {
  // У вебі expo-localization працює без нативного модуля
  if (
    Platform.OS !== 'web' &&
    !requireOptionalNativeModule('ExpoLocalization')
  ) {
    if (__DEV__) {
      console.warn(
        'expo-localization недоступний — потрібна нова development build; мова англійська',
      );
    }
    return 'en';
  }
  const localization =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('expo-localization') as typeof import('expo-localization');
  return localization.getLocales()[0]?.languageCode === 'uk' ? 'uk' : 'en';
}

# Документи з опублікованих сторінок

Еталон — «Політика конфіденційності» й «Умови використання» (`src/views/legal/legal-web-document.tsx`). Екран показує сторінку GitHub Pages (`legal/*.html`, див. [legal-pages.md](../legal-pages.md)) у `react-native-webview` під навбаром застосунку. Той самий екран відкривається з профілю (`src/app/(tabs)/profile/privacy.tsx`, `terms.tsx`) і з екрана входу (`src/app/(auth)/privacy.tsx`, `terms.tsx` — посилання в `LegalNotice`).

## Мова документа

- Сайт двомовний: англійська — у корені (`…/privacy.html`), українська — у `…/uk/` (див. [legal-pages.md](../legal-pages.md)). Екран відкриває версію за основною мовою пристрою: `useLegalLanguage()` (`src/views/legal/use-legal-language.ts`) — `getLocales()[0].languageCode === 'uk'` → `'uk'`, інакше `'en'`; адреса — `legalPageUrl(page, language)` з `src/constants/legal.ts`. Мова обчислюється один раз при відкритті екрана (на iOS `getLocales()` не змінюється, поки застосунок працює); «Спробувати ще» лишається на тій самій мові.
- Змінюється лише текст сторінки: заголовок у навбарі (`legalPages[page].title`), «Назад», повідомлення про помилку й «Спробувати ще» — українською для обох мов, бо інтерфейс застосунку одномовний.
- `expo-localization` — нативний модуль: потрібна development build, що його містить. Хук підключає його ліниво (`require` у `try`): у збірці без модуля статичний імпорт кидав `Cannot find native module 'ExpoLocalization'` ще під час завантаження маршрутів і клав увесь застосунок. Тепер у такій збірці документ відкривається англійською (як для невідомої мови), у dev — з оверлеєм LogBox і попередженням, що потрібна нова збірка. Його config plugin в `app.json` (без опцій) додав `npx expo install`; лишаємо: на iOS без опцій він нічого не змінює, на Android ставить `android:supportsRtl="true"`, що вже є в маніфесті. Опцію `supportedLocales` (вибір мови застосунку в налаштуваннях системи) не вмикаємо — інтерфейс одномовний.

## Скрол і навбар

- WebView лежить усередині `NavigationView` як звичайний блок контенту, власний скрол вимкнено (`scrollEnabled={false}`). Висоту задає сама сторінка: `HEIGHT_SCRIPT` (`injectedJavaScript`) шле `{ type: 'height', value }` через `postMessage` при завантаженні і на кожну зміну (`ResizeObserver`), застосунок оновлює висоту лише при різниці > 1.
- Так навбар згортається, свайп назад і відступ під home indicator працюють як на інших екранах. WebView з власним скролом під навбаром навбар не згорнув би (він слухає скрол `NavigationView`).

## Режим embed

- Застосунок відкриває `<url>?embed=1&theme=light|dark` (`buildEmbedUrl`). Синхронний скрипт сторінки до першого кадру ставить `data-embed` і `data-theme` на `<html>`; CSS ховає шапку, навігацію й футер сайту, робить фон прозорим і бере кольори з `src/constants/colors.ts` (генератор імпортує палітру). Без параметра сторінка в браузері незмінна.
- Не ховати шапку з застосунку (`injectedJavaScriptBeforeContentLoaded`): на Android це «experimental» і шапка може мигнути.
- Тема, поки екран відкритий, змінюється без перезавантаження: `injectJavaScript(themeScript(scheme))`. Нова спроба завантаження бере поточну тему в URL.
- Сторінки з embed мають бути задеплоєні раніше за реліз застосунку, інакше в ньому видно шапку сайту.

## Стани

- `loading` — індикатор (`muted`) у блоці 360 pt; WebView уже в дереві з висотою 1 і `opacity: 0` (без білого кадру на темній темі, фон WebView прозорий).
- `ready` — сторінка завантажилась (`onLoadEnd`) **і** повідомила висоту.
- `error` — `onError`, `onHttpError` зі `statusCode >= 400` або 10 с без `ready`. Повідомлення «Не вдалося завантажити документ», «Спробувати ще» перемонтовує WebView новим `key`. Збережених чи вбудованих версій тексту не показуємо: HTTP-кеш WebView вимкнено (`cacheEnabled={false}`, Android `cacheMode='LOAD_NO_CACHE'`) — інакше без мережі WebView показує раніше завантажену сторінку замість помилки. Помилка після `ready` екран не змінює.
- Стан виводиться з `hasFailed`, `isLoaded` і висоти, а не окремим `setState` в ефекті (правило `react-hooks/set-state-in-effect`).

## Посилання

`onShouldStartLoadWithRequest` пропускає лише сам документ (адреса без `?…` і `#…` збігається), решту відкриває поза екраном і повертає `false`: `mailto:` — `Linking.openURL`, `http(s)` — `openBrowserAsync`, інші схеми (`tel:`, `sms:`) — теж `Linking.openURL` з `.catch`, без `canOpenURL` (на iOS він повертає `false` без `LSApplicationQueriesSchemes`). `dataDetectorTypes={['none']}` — **масивом**: рядок `'none'` на iOS працює (WebView.ios обгортає його в масив), а на Android доходить до C++-розбору маски `RNCWebViewDataDetectorTypesMaskWrapped` і застосунок падає при відкритті документа (assertion `value.isObject()`, signal 6). `allowsLinkPreview={false}`. На Android колбек не викликається для першого завантаження — так і треба.

## Web і збірка

- На web WebView немає: екран одразу відкриває сторінку в новій вкладці (`openBrowserAsync`, без embed) і повертається назад.
- `react-native-webview` — нативний модуль: після додавання потрібна нова development build і новий бінарник для сторів; OTA на старі збірки не доставляється.
- Якщо після нової development build застосунок падає при запуску з dyld «Symbol not found» (`Sealable` при лінкуванні або `hermes::cdp::CDPDebugAPI` у `React.framework`), або `EXC_BAD_ACCESS` у `facebook::react::Props::Props` з `ExpoModulesCore`, у `ios/Pods` лежать розпаковані бінарники не тієї конфігурації: `React-Core-prebuilt`, `hermes-engine` і попередньо зібрані модулі Expo (`ExpoModulesCore`, `ExpoImage`, `ExpoFont`, `ExpoFileSystem`, `ExpoModulesWorklets`) мають бути debug для Debug-збірки — маркер `artifacts/.last_build_configuration` цього не гарантує (бачили маркер `debug` над release-бінарником). Перевірка: `nm -gU …/React.framework/React | grep -c Sealable` > 0 у debug. Виправлення: видалити ці каталоги в `ios/Pods`, `LANG=en_US.UTF-8 pod install` (без `LANG` CocoaPods падає на Unicode) і перезібрати.
- Типи: `<WebView<object>>` і `useRef<WebView<object>>` — типовий параметр класу `undefined` робить пропси `never`.

## Перевірка без деплою

1. Сервер сторінок: `python3 -m http.server 8090 -d legal --bind 127.0.0.1`.
2. Окремий Metro з локальною адресою: `EXPO_PUBLIC_LEGAL_BASE_URL=http://localhost:8090 npx expo start --port 8082` (на Android-емуляторі адреса — `http://10.0.2.2:8090`). Змінна вбудовується в бандл, тож звичайний Metro на 8081 нічого не знає про локальні сторінки.
3. Сценарій: `UI_METRO=http://localhost:8082 .claude/skills/ui-check/scripts/ui run .claude/skills/ui-check/flows/legal.flow`.
4. Мова: на iOS Simulator застосунок запускається з потрібною мовою без зміни налаштувань — `xcrun simctl launch booted <bundle id> -AppleLanguages "(en)"` (або `"(uk)"`). Вміст WebView у дерево доступності не потрапляє, тож мову підтверджує журнал сервера сторінок (`GET /uk/privacy.html…` чи `GET /privacy.html…`) або скріншот. На Android — змінити мову емулятора в налаштуваннях.

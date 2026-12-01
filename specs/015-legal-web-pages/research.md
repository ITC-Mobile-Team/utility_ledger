# Research: Документи з опублікованих сторінок

## R1. Чим показувати сторінку в застосунку

- **Decision**: `react-native-webview` (рекомендована версія для SDK 58 — 14.0.1), ставиться через `npx expo install react-native-webview`.
- **Rationale**: це бібліотека, яку документує Expo SDK 58 (`docs.expo.dev/versions/v58.0.0/sdk/webview/`), вона входить в Expo Go і підтримує New Architecture. Вбудованого модуля Expo для показу HTML всередині екрана немає.
- **Alternatives considered**: `expo-web-browser` (`openBrowserAsync`) — це окреме браузерне вікно зі своїм тулбаром, не екран застосунку з нашим навбаром і без змоги сховати шапку сайту (суперечить FR-003, FR-003a); завантажувати HTML через `fetch` і розбирати в нативні `Text` — по суті повторює поточний екран і ламається від будь-якої зміни верстки.
- **Наслідок для доставки**: нативний модуль — потрібна **нова development build** (`eas build --profile development` або `npx expo run:ios|android`) і новий бінарник у сторах; OTA-оновленням на наявні збірки фіча не доставляється (без модуля екран упаде). Порядок: спершу збірка з модулем, потім JS.

## R2. Скрол і навбар

- **Decision**: WebView лежить усередині `NavigationView` як звичайний блок контенту, власний скрол вимкнено (`scrollEnabled={false}`), висоту WebView задає висота документа, яку сторінка повідомляє через `window.ReactNativeWebView.postMessage` (скрипт, що вставляє застосунок через `injectedJavaScript`: `ResizeObserver` на `document.documentElement` → `{ type: 'height', value }`).
- **Rationale**: навбар `short`, згортання, свайп назад і нижній відступ під home indicator працюють як на всіх екранах профілю (FR-003); `NavigationView` — це скрол, а WebView зі своїм скролом усередині чужого скролу дає конфлікт жестів і не згортає навбар.
- **Alternatives considered**: WebView на весь екран зі своїм скролом під навбаром з `contentInset` — навбар не згортається (він слухає `scrollY` свого скролу), відступи довелося б дублювати вручну.
- **Деталь**: висота — ціле число, оновлюється лише при зміні більше ніж на 1 pt, щоб не зациклитись; до першого повідомлення WebView має висоту 1 і прозорість 0.

## R3. Як сховати шапку й навігацію сайту (FR-003a)

- **Decision**: застосунок відкриває сторінку з параметрами `?embed=1&theme=<light|dark>`. Генератор `scripts/build-legal-pages.mts` додає в `<head>` кожної сторінки документа маленький синхронний скрипт, що до першого малювання ставить `data-embed` і `data-theme` на `<html>`, і CSS: `[data-embed] header, [data-embed] nav, [data-embed] footer { display: none }`, `[data-embed] main { margin: 0; padding: 0 }`, `[data-embed] body { background: transparent }`.
- **Rationale**: працює однаково на iOS і Android до першого кадру (без «стрибка» шапки); без параметра сторінка в браузері така сама, як зараз (вимога App Store і FR-003a).
- **Alternatives considered**: `injectedJavaScriptBeforeContentLoaded` з CSS із застосунку — на Android за документацією «experimental … not 100% reliable», тобто можлива поява шапки на кадр; CSS після завантаження (`injectedJavaScript`) — шапка видна, доки сторінка вантажиться.

## R4. Тема сторінки = тема застосунку (FR-006)

- **Decision**: у режимі `embed` сторінка бере палітру застосунку: генератор імпортує `src/constants/colors.ts` (файл без імпортів, як і `legal.ts`) і пише CSS-змінні для `[data-embed][data-theme=light]` і `[data-embed][data-theme=dark]` з кольорів `surface`, `ink`, `muted`, `line`, `purpleSoft`, `purpleInk`. `color-scheme` теж береться з `data-theme`, а не з `prefers-color-scheme`. Зміна теми, поки екран відкритий, — `webViewRef.injectJavaScript("document.documentElement.dataset.theme='dark'")` без перезавантаження.
- **Rationale**: у застосунку є власний вибір теми («Світла / Темна / Як у системі», `docs/patterns/preferences.md`), а `prefers-color-scheme` у WebView дивиться на систему; картка має бути того ж кольору, що й поточна картка документа (`surface`), а фон — фон екрана (прозорий WebView над `bg` від `NavigationView`).
- **Alternatives considered**: `forceDarkOn` (лише Android, не постійний між запусками); перезавантаження з новим `?theme=` — блимання і повторний запит.

## R5. Без білого спалаху (SC-004)

- **Decision**: `style={{ backgroundColor: 'transparent' }}` у WebView, сторінка в `embed` теж з прозорим `body`; WebView прозорий (`opacity: 0`) доки не прийшли `onLoadEnd` без помилки й перша висота; до того — індикатор завантаження застосунку на фоні `bg`.
- **Rationale**: власний фон WebView до завантаження білий; прозорість + прихований до готовності контент прибирають світлий кадр на темній темі. Документація бібліотеки прозорий фон не описує — перевірити на обох платформах у quickstart (крок 5).

## R6. Помилки й повтор (FR-005, SC-003)

- **Decision**: помилка = `onError` (немає мережі, DNS, тайм-аут) або `onHttpError` зі `statusCode >= 400` для головного документа. Стан `error` показує повідомлення застосунку (не `renderError` бібліотеки), «Спробувати ще» перемонтовує WebView новим `key`. Власний тайм-аут 10 с від початку завантаження без `onLoadEnd` → `error` (SC-003). Збережених версій немає: `cacheEnabled` лишається типовим (HTTP-кеш GitHub Pages ~10 хв — «звичайне кешування» з FR-008), офлайн-режим кешу (`LOAD_CACHE_ONLY`/`LOAD_CACHE_ELSE_NETWORK`) не вмикаємо.
- **Rationale**: уточнення сесії 2026-12-01 — без мережі лише помилка з повтором.

## R7. Посилання всередині документа (FR-007, SC-005)

- **Decision**: `onShouldStartLoadWithRequest` дозволяє лише адресу самого документа (той самий шлях, будь-які параметри та `#якорі`); `mailto:` → `Linking.openURL`; будь-яке інше `http(s)` → `openBrowserAsync` (`expo-web-browser`, уже в проєкті); повертає `false`. `setSupportMultipleWindows` лишається типовим (`true`), а `target=_blank` обробляє той самий колбек. `dataDetectorTypes='none'`, щоб iOS не робив посиланнями номери й дати.
- **Rationale**: екран документа ніколи не показує іншу сторінку. На Android колбек не викликається для першого завантаження — це і потрібно.

## R8. Розмір шрифту

- **Decision**: Android — типова поведінка `textZoom` (слідує за системним масштабом шрифту); iOS — у режимі `embed` базовий шрифт `font: -apple-system-body` з розмірами заголовків у `em`, щоб сторінка слідувала Dynamic Type. `-webkit-text-size-adjust: 100%` уже є; `overflow-wrap: anywhere` для посилань уже є — горизонтальної прокрутки немає.

## R9. Маршрути

- **Decision**: два набори тонких маршрутів, що рендерять один компонент: `src/app/(tabs)/profile/privacy.tsx`, `terms.tsx` (наявні) і нові `src/app/(auth)/privacy.tsx`, `terms.tsx` (додаються в `src/app/(auth)/_layout.tsx`). `LegalNotice` робить `router.push('/privacy' | '/terms')` замість `openBrowserAsync`.
- **Rationale**: `(auth)` захищений `Stack.Protected guard={!isSignedIn}`, `(tabs)` — для тих, хто увійшов; один спільний маршрут поза групами піднімався б над таб-баром і ламав би правило «вкладений екран профілю — без таб-бару в стеку профілю» (`docs/patterns/tab-bar.md`). URL `/privacy` і `/profile/privacy` не конфліктують.
- **Alternatives considered**: спільний маршрут у корені `src/app/legal/[document].tsx` — потребує окремого екрана в кореневому `Stack` поза guard-ами, а «Назад» з профілю виходив би з табів.

## R10. Що лишається від вбудованого тексту

- **Decision**: `src/constants/legal.ts` лишається джерелом для генератора (FR-010) і місцем адрес (`PRIVACY_URL`, `TERMS_URL`); застосунок більше не імпортує `privacyPolicy`/`termsOfUse`. Компонент `src/views/profile/legal-document.tsx` видаляється. Поле `badge` лишається — його використовує генератор.

# Research: Англійські версії юридичних сторінок

## R1. Як застосунок дізнається мову пристрою

- **Decision**: `expo-localization` (`npx expo install expo-localization`, рекомендована ~58.0.5 для SDK 58). Мова документа — `getLocales()[0].languageCode === 'uk' ? 'uk' : 'en'`, обчислюється один раз при відкритті екрана документа (не `useLocales`).
- **Rationale**: Модуль Expo, документований для SDK 58 (`docs.expo.dev/versions/v58.0.0/sdk/localization/`); `getLocales()` повертає мови в порядку, заданому користувачем, тож `[0]` — основна мова. `languageCode` без регіону — `uk-UA` і `uk` однаково дають `uk` (edge case spec). Спека вимагає мову «на момент відкриття документа», а `useLocales` на iOS документовано неоднозначно (на iOS результат не змінюється, поки застосунок працює), тож живе оновлення не обіцяємо.
- **Наслідок для збірки**: модуль нативний, у поточній development build його немає (`ios/Podfile.lock` без `ExpoLocalization`) → потрібна нова development build. Гілка й так потребує нової збірки через `react-native-webview` (015), застосунок ще не випущено, тож окремого бінарника для сторів не додається. Config plugin не потрібен (`supportedLocales` вмикає вибір мови застосунку в налаштуваннях системи — це поза обсягом).
- **Alternatives considered**: `Intl.DateTimeFormat().resolvedOptions().locale` у Hermes — без нової збірки, але залежить від збірки ICU у Hermes і на Android може повертати `en-US` незалежно від системи; `NativeModules.SettingsManager` / `I18nManager.getConstants().localeIdentifier` — недокументовані платформні деталі. Обидва суперечать принципу I (віддавати перевагу модулям Expo).

## R2. Структура сайту

- **Decision**: генератор пише англійські сторінки в `legal/index.html`, `legal/privacy.html`, `legal/terms.html` і українські в `legal/uk/index.html`, `legal/uk/privacy.html`, `legal/uk/terms.html`. Посилання між сторінками відносні (`privacy.html` у межах мови; перемикач: `uk/privacy.html` ↔ `../privacy.html`).
- **Rationale**: Відповідь у clarify (англійська в корені, українська в `/uk/`). Відносні посилання працюють і на GitHub Pages (`/utility_ledger/…`), і на локальному сервері (`http://localhost:8090/…`). `…/uk` без косої риски GitHub Pages сам перенаправляє на `…/uk/` (каталог з `index.html`); локальний `python3 -m http.server` робить те саме.
- **Alternatives considered**: `privacy.uk.html` поруч — плоско, але адреси менш читабельні й не відповідають рішенню clarify; одна сторінка з двома мовами й JS-перемиканням — ламає «одна адреса = одна мова» (FR-005a) і режим застосунку.

## R3. Одне джерело текстів двох мов

- **Decision**: тексти обох мов лишаються в `src/constants/legal.ts` без імпортів. Тип `LegalLanguage = 'uk' | 'en'`; `legalContent: Record<LegalLanguage, LegalSiteContent>`, де `LegalSiteContent` має `privacy`, `terms`, `support` (текст сторінки підтримки переїжджає зі скрипта в константи), підписи навігації, описи сторінок (`<meta description>`), підпис перемикача. Дата редакції — окремий рядок на мову (`'1 грудня 2026 року'`, `'December 1, 2026'`).
- **Rationale**: FR-008; файл читає Node-скрипт поза бандлером, а імпорт `./legal-en.ts` з явним розширенням зламав би `tsc` (немає `allowImportingTsExtensions`), без розширення — Node. Застосунку потрібні лише українські назви (навбар) і адреси — вони теж тут.
- **Alternatives considered**: окремі `legal-uk.ts` / `legal-en.ts`, які скрипт імпортує напряму — працює, але спільні константи (email, назва, розробник) довелося б дублювати; JSON-файли перекладів — втрачається типізація й шаблони рядків.
- **Дата англійською**: явний рядок, а не `Intl` — формат українського бейджа («1 грудня 2026 року») `Intl` не відтворює («1 грудня 2026 р.»).

## R4. Захист від розбіжності мов

- **Decision**: генератор перед записом файлів порівнює структуру документів двох мов (кількість розділів; для кожного розділу — наявність `body` і кількість `items`) і завершується з помилкою й описом розбіжності, нічого не записавши.
- **Rationale**: Edge case spec («збірка не повинна дозволяти опублікувати мовну версію з відсутнім розділом»), SC-002. Перевірка дешева й не потребує тестового раннера.
- **Alternatives considered**: перевірка в CI — workflow лише публікує готовий `legal/`, генерація локальна; тест — раннера в проєкті немає.

## R5. Мітки мови й SEO

- **Decision**: `<html lang="en">` / `<html lang="uk">`; у `<head>` — `<link rel="alternate" hreflang="en|uk|x-default">` з абсолютними адресами від `LEGAL_SITE_URL` (опублікована адреса, не `EXPO_PUBLIC_LEGAL_BASE_URL`); `<title>` і `description` мовою сторінки.
- **Rationale**: FR-003. `x-default` → англійська (корінь).

## R6. Перемикач мови

- **Decision**: посилання «Українська» / «English» у шапці сторінки (`header`), поруч із назвою застосунку; поточна мова не посилання. У режимі застосунку шапка вже прихована (`[data-embed] header { display: none }`) — перемикача не видно без окремого правила.
- **Rationale**: FR-005, US3 сценарій 2. Без автоперенаправлення (FR-005a) — жодного JS, лише посилання.

## R7. Переклад

- **Decision**: асистент перекладає наявні українські тексти вручну, розробник вичитує. Власні назви без змін (Utility Ledger, Apple, Google, Firebase, Cloud Firestore, svitlo-proxy, svitlo.live); «ПАТ «Полтаваобленерго»» → "Poltavaoblenergo PJSC"; Полтава, Кременчук → Poltava, Kremenchuk; «Уповноважений Верховної Ради України з прав людини» → "Ukrainian Parliament Commissioner for Human Rights". Рядок підтримки «Ми відповідаємо українською» → "We reply in Ukrainian or English" (англомовному читачеві інакше нема сенсу писати) — і в українській версії відповідно «українською або англійською», щоб зміст збігався.
Назви кнопок і розділів застосунку в англійському тексті — англійською з українським оригіналом у дужках ("Profile (Профіль)", "Delete Account (Видалити акаунт)"), однаково в усіх трьох документах: інтерфейс застосунку український, і читач має знайти кнопку.
- **Rationale**: Assumptions spec; edge case про власні назви. Зміна про мову відповіді — єдина змістова правка, вона випливає з появи англійської аудиторії.

## R8. Як застосунок будує адресу

- **Decision**: `legalPageUrl(page, language)` у `src/constants/legal.ts`: `en` → `${LEGAL_BASE_URL}/${page}.html`, `uk` → `${LEGAL_BASE_URL}/uk/${page}.html`. `legalPages` лишає українські `title` (навбар), `url` замінюється функцією. `LegalWebDocument` бере мову з хука `useLegalLanguage()` (`src/views/legal/use-legal-language.ts`) і передає адресу в `buildEmbedUrl`, `onShouldStartLoadWithRequest` (порівняння без query) і web-гілку (`openBrowserAsync`).
- **Rationale**: FR-006a; обидва входи (профіль і `(auth)`) уже йдуть через один екран, тож вибір мови в одному місці.

## R9. Перевірка мови в симуляторі

- **Decision**: iOS — запуск застосунку з аргументами `-AppleLanguages "(en)"` (`xcrun simctl launch booted <bundle id> -AppleLanguages "(en)"`), що змінює `Locale.preferredLanguages` лише для цього запуску; українська — `"(uk)"`. Якщо `ui-check` не передає аргументи — змінити мову симулятора в Settings → General → Language & Region. Android — мова емулятора в налаштуваннях.
- **Rationale**: Перевірка FR-006a / SC-005 без зміни коду; вміст WebView не потрапляє в дерево доступності, тож мову тексту підтверджує скріншот або журнал запитів сервера сторінок (`python3 -m http.server` пише шлях `/uk/privacy.html` чи `/privacy.html`).

## R10. Публікація

- **Decision**: після реалізації й перевірки `feature/legal` вливається в `main` (PR), workflow `Legal pages` перевикладає `legal/` разом із `legal/uk/` (workflow завантажує всю теку — змін не потрібно). Після деплою — `curl -s -o /dev/null -w "%{http_code}"` по 6 адресах і по `…/uk` без косої риски.
- **Rationale**: Clarify (публікація одразу), FR-009, SC-001. Режим embed (015) теж потрапляє на сайт цим самим злиттям.

---

description: "Task list for 018-app-localization"
---

# Tasks: Локалізація застосунку (EN, UA) і вибір мови

**Input**: Design documents from `/specs/018-app-localization/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/i18n.md](contracts/i18n.md), [quickstart.md](quickstart.md)

**Tests**: автотестів специфікація не вимагає. Перевірка — `npx tsc --noEmit` (повнота англійського словника), `npx expo lint`, ui-check flow і ручні сценарії [quickstart.md](quickstart.md).

**Organization**: задачі згруповані за user story. Основа (Phase 2) — модуль `src/i18n`, налаштування мови й формати за мовою — блокує всі історії. Після неї US2 (екран «Мова») і US3 (документи) малі й незалежні; US1 (переклад усіх екранів) — найбільша, розбита на групи екранів, які можна робити паралельно. US4 (канвас) не торкається коду.

**Правила для кожної задачі перекладу** (з [contracts/i18n.md](contracts/i18n.md)):

- тексти й формати в компоненті — лише з `useI18n()` (`t`, `format`, `plural`), без імпорту словника напряму (React Compiler);
- словник розбитий на файли за групами: ключі групи `<group>` живуть у `src/i18n/uk/<group>.ts` (ім'я файлу — kebab-case від назви групи: `startTab` → `start-tab.ts`, `editName` → `edit-name.ts`, решта збігаються) (текст дослівно як був) і `src/i18n/en/<group>.ts`, обидва — у тій самій задачі; кожна задача пише лише у файли своїх груп (вказані в задачі), тож задачі з [P] не конфліктують; `src/i18n/uk/index.ts` і `src/i18n/en/index.ts` лише збирають групи й не редагуються задачами історій;
- чисті функції й сервіси отримують `language: AppLanguage` або `t` параметром, глобальну мову не читають;
- підписи доступності (`accessibilityLabel`, `accessibilityHint`) і тексти `Alert` перекладаються разом з видимим текстом;
- внутрішні повідомлення `throw new Error(…)`, які не показуються користувачу, регулярні вирази розбору сторінок постачальників і назви постачальників (`ДТЕК …`, `Полтаваобленерго`) не перекладаються;
- англійський текст — природний переклад, коротший або не довший за український, де можливо (ширина 375 pt).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна виконувати паралельно (різні файли, без залежностей)
- **[Story]**: US1–US4 зі [spec.md](spec.md)

---

## Phase 1: Setup

**Purpose**: нативна конфігурація (потрібна нова development build).

- [X] T001 Додати в `app.json` опції плагіна `expo-localization`: замінити рядок `"expo-localization"` у `plugins` на `["expo-localization", { "supportedLocales": ["en", "uk"] }]` (research R4); після цього зібрати нову development build `npx expo run:ios` (і `npx expo run:android`) — без неї решта задач працює, бо вибір мови в застосунку від плагіна не залежить

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: модуль перекладів, налаштування мови й формати за мовою. ⚠️ Жодна історія не починається до завершення цієї фази.

- [X] T002 Створити `src/i18n/device-language.ts`: `getDeviceLanguage(): AppLanguage` — перенести лінивий `require('expo-localization')` з `src/views/legal/use-legal-language.ts`; `getLocales()[0]?.languageCode`: `'uk'` → `'uk'`, `'en'` → `'en'`, інше, `null` або недоступний модуль → `'en'` (у `__DEV__` — `console.warn`, як зараз); регіон ігнорується (`uk-UA` → `uk`)
- [X] T003 [P] Створити `src/i18n/plural.ts`: `type PluralForms = { uk: readonly [string, string, string]; en: readonly [string, string] }` і `plural(language, count, forms)` — для `uk` правило наявного `pluralize` з `src/services/ledger/format.ts` (`[1 адреса, 2 адреси, 5 адрес]`), для `en` — `count === 1 ? one : other`
- [X] T004 Створити еталонний український словник: файли груп `src/i18n/uk/<group>.ts` (кожен — `export const <group> = { … } as const`) для `common`, `tabs`, `onboarding`, `auth`, `objects`, `services`, `month`, `reading`, `amount`, `bill`, `analytics`, `outages`, `profile`, `account`, `editName`, `language`, `theme`, `startTab`, `legal`, `notifications`, `errors`, `format` і збірник `src/i18n/uk/index.ts` (`export const uk = { common, tabs, … } as const`); у цій задачі заповнити `format` (місяці називний `months`, місцевий `monthsIn` з наявних `monthNames`/`monthLocative`, одиниці тривалості «год»/«хв», префікси адреси «вул.», «буд.», «корп.», «кв.», «м.», суфікси тарифу «міс.», «день», «Сума щомісяця», `billingModeShortTitle`, форми множини з `pluralForms`) і `language` (`title: 'Мова'`, `subtitle: 'Мова інтерфейсу'`, `system: 'Як у системі'`, `systemHint: (name: string) => …` для підпису поточної мови системи); решта груп — порожні обʼєкти, які заповнюють задачі історій (кожна — у файлах своїх груп)
- [X] T005 Створити `src/i18n/types.ts`: `AppLanguage = 'uk' | 'en'`; `Translations` — рекурсивний тип, виведений з `typeof uk` (з `src/i18n/uk/index.ts`), і `GroupTranslations<K extends keyof Translations>` для файлів груп, що розширює рядкові літерали до `string`, а функції лишає з їхніми сигнатурами (відсутній, зайвий ключ або інша сигнатура в `en` — помилка `tsc`, FR-012)
- [X] T006 Створити англійський словник: файли груп `src/i18n/en/<group>.ts` (кожен — `export const <group>: GroupTranslations<'<group>'> = { … }`) і збірник `src/i18n/en/index.ts` (`export const en: Translations = { … }`) з англійськими значеннями для всього, що є в українських групах після T004 (`January`…, `monthsIn` → «in January», «h»/«min», префікси адреси за research R10: без префікса вулиці, номер будинку без префікса, `bldg`, `apt`; «mo», «day», «Monthly amount»; `language.system: 'System'`, `subtitle: 'App language'`)
- [X] T007 Створити `src/i18n/format.ts`: функції з явним `language: AppLanguage` (контракт `format`): `getSeparators(language)` (`uk`: група — звичайний пробіл `' '`, як зараз у `formatMoney`/`formatNumber`/`formatReading`, дріб `','`; `en`: група `','`, дріб `'.'`; символи поля суми в `amount-input.tsx` лишаються з нерозривним пробілом `'\u00A0'`, як зараз), `formatNumber`, `formatMoney(kopecks, language, withCurrency = true)` («12 803,00 ₴» / «12,803.00 ₴», «₴» після суми через пробіл, мінус «−»), `formatMoneyInput(kopecks, language)` і `formatReadingInput(value, language)` — рядок для поля введення **без роздільника тисяч в обох мовах** («1115,50» / «1115.50», «123,45» / «123.45»), `formatReading(value, fractionDigits, language)`, `getMonthName`, `formatMonthTitle`, `getMonthIn`, `formatDuration(minutes, language)` («2 год 30 хв» / «2 h 30 min»), `formatTariff(service, language)`, `formatAddress`, `formatShortAddress`, `formatObjectSubtitle(object, language)`, `getCityLabel(city, language)`, `matchesCityQuery(city, query)`; перенести логіку з `src/services/ledger/format.ts` і `src/services/ledger/meter-format.ts` без зміни українського виводу (SC-002)
- [X] T008 Оновити `src/services/ledger/format.ts` і `src/services/ledger/meter-format.ts`: прибрати перенесені в `src/i18n/format.ts` таблиці й тексти (лишити `toMonthKey`, `parseMonthKey`, `isMonthKey`, `getPreviousMonth`, `getDaysInMonth`, `roundTo`, `subtractReadings` тощо); `parseMoney` і `parseReadingInput` приймають і `,`, і `.` як дріб — це коректно лише тому, що сирий рядок поля ніколи не містить роздільника тисяч: усі значення, які потрапляють у поле (збережена сума, чип «Минулого місяця», збережений показник), підставляються через `formatMoneyInput`/`formatReadingInput`, а не через `formatMoney`/`formatReading`; `sanitizeReadingInput(text, format, decimal)` замінює `,`/`.` на дробовий роздільник мови; оновити всі імпорти в `src/` (тимчасово передаючи `'uk'`, поки екран не переведено на `useI18n()`), щоб `npx tsc --noEmit` проходив. *Зроблено так:* старі імена в `format.ts`/`meter-format.ts` лишилися тонкими обгортками з `'uk'` і позначкою `@deprecated`, щоб не чіпати ~80 викликів двічі; кожна задача US1 переводить свої виклики на `useI18n().format`, а T049 видаляє обгортки
- [X] T009 [P] Розширити `src/constants/cities.ts`: тип запису з `nameEn` і `regionEn` (транслітерація КМУ 2010: `Poltava` / `Poltava Oblast`, `Kyiv` / `Kyiv City`, `Kharkiv` / `Kharkiv Oblast`, `Lviv`, `Dnipro` / `Dnipropetrovsk Oblast`, `Odesa`, `Zaporizhzhia`, `Vinnytsia`, `Chernihiv`, `Cherkasy`, `Sumy`, `Zhytomyr`, `Khmelnytskyi`, `Rivne`, `Lutsk` / `Volyn Oblast`, `Ternopil`, `Ivano-Frankivsk`, `Uzhhorod` / `Zakarpattia Oblast`, `Chernivtsi`, `Kropyvnytskyi` / `Kirovohrad Oblast`, `Mykolaiv`, `Kherson`, `Kremenchuk` / `Poltava Oblast`, `Bila Tserkva` / `Kyiv Oblast`); збережений тип `City { name, region }` у `src/services/ledger/types.ts` не змінювати (data-model «City»)
- [X] T010 Створити `src/services/preferences/language.ts` і експортувати з `src/services/preferences/index.ts`: `LanguagePreference = 'system' | 'uk' | 'en'`, `LANGUAGE_KEY = 'languagePreference'`, `LANGUAGE_PREFERENCES = ['system', 'uk', 'en']`, `DEFAULT_LANGUAGE: LanguagePreference = 'system'`, `parseLanguagePreference(value: string | null)` — «невідоме, пошкоджене чи відсутнє значення → `'system'`», `resolveLanguage(preference, deviceLanguage): AppLanguage` за таблицею data-model «AppLanguage»
- [X] T011 Розширити `src/providers/preferences-provider.tsx`: читати `LANGUAGE_KEY` разом з `THEME_KEY` і `START_TAB_KEY` до першого рендеру; у стані — `languagePreference` і `language` (= `resolveLanguage(preference, getDeviceLanguage())`); `setLanguagePreference(next)` — спершу стан (тексти змінюються в цьому ж рендері), потім `storage.setItem(LANGUAGE_KEY, next).catch(() => {})`; у режимі `'system'` — підписка на `AppState` `'change'` → `'active'` перечитує `getDeviceLanguage()` і оновлює `language`, якщо змінилась (FR-010); вихід і видалення акаунта ключ не чіпають (FR-008)
- [X] T012 Створити `src/i18n/index.ts`: `createI18n(language)` → `{ language, t, plural, format, separators }` (формати з T007 з підставленою мовою), кеш по одному обʼєкту на мову (стабільна ідентичність у межах мови, нова при зміні); `useI18n()` бере `language` з `usePreferences()` і повертає `createI18n(language)`; реекспорт типів `AppLanguage`, `Translations`, `PluralForms`
- [X] T013 Перевести `src/services/preferences/theme.ts` і `src/services/preferences/start-tab.ts` на підписи зі словника: прибрати `labels`, `getThemeLabel(preference, t)` / `getStartTabLabel(tab, t)` беруть `t`; додати ключі в групи `theme` і `startTab` (`src/i18n/{uk,en}/theme.ts`, `src/i18n/{uk,en}/start-tab.ts`) («Як у системі»/«System», «Світла»/«Light», «Темна»/«Dark», назви вкладок); оновити виклики й перекласти решту текстів і підписів доступності в `src/views/profile/theme-option-card.tsx`, `src/views/profile/start-tab-row-content.tsx`, `src/views/profile/start-tab-row.tsx`, `src/views/profile/start-tab-row.ios.tsx`, `src/views/profile/start-tab-row.android.tsx` (повністю — у T020 їх немає) і виклики в `src/app/(tabs)/profile/index.tsx`
- [X] T014 Додати `docs/patterns/localization.md` і рядок в індекс `docs/patterns/README.md`: модуль `src/i18n` (словники, `Translations`, `useI18n()`), чому лише через хук (React Compiler), як додати текст (обидва словники в одній зміні, групи за екраном, функції для відмінків і множини), формати за мовою й роздільники, правило для сервісів (мова параметром), що не перекладається (дані користувача й постачальників, внутрішні помилки), міста (`getCityLabel`), перевірка (`tsc`, grep кирилиці)
- [X] T015 Оновити `docs/patterns/preferences.md`: третє налаштування — мова (`languagePreference`, `system`/`uk`/`en`, читання до першого кадру, `AppState` у режимі «Як у системі», виходом не скидається)

**Checkpoint**: `npx tsc --noEmit` проходить; застосунок виглядає як до фічі (усі виклики форматів передають `'uk'` або вже беруть мову з `useI18n()`).

---

## Phase 3: User Story 2 - Вибрати мову в профілі (Priority: P1) 🎯 MVP

**Goal**: «Профіль → Застосунок → Мова» з варіантами «Як у системі» / «Українська» / «English»; вибір застосовується одразу й запамʼятовується.

**Independent Test**: [quickstart.md](quickstart.md), сценарії 4, 5, 7 — на перекладених екранах (профіль, таби) мова змінюється одразу, екран «Мова» лишається відкритим, після перезапуску — вибрана мова.

- [X] T016 [US2] Перекласти таби: `src/app/(tabs)/_layout.tsx` (назви табів з `t.tabs`); ключі в групі `tabs` (`src/i18n/{uk,en}/tabs.ts`: «Обʼєкти»/«Objects», «Світло»/«Outages», «Аналітика»/«Analytics», «Профіль»/«Profile»)
- [X] T017 [P] [US2] Створити `src/views/profile/language-option-card.tsx` (експорт з `src/views/profile/index.ts`): картка-radio за зразком `src/views/profile/theme-option-card.tsx` без сцени логотипу — `Pressable` з `guarded={false}`, `accessibilityRole='radio'`, `accessibilityState={{ checked }}`, testID `language.option.<value>`; підпис: `system` — `t.language.system` з підписом поточної мови системи (`t.language.systemHint`), `uk` — завжди «Українська», `en` — завжди «English»; група `language` (`src/i18n/{uk,en}/language.ts`)
- [X] T018 [US2] Створити екран `src/app/(tabs)/profile/language.tsx` за зразком `src/app/(tabs)/profile/theme.tsx`: `NavigationView` з `title={t.language.title}`, `subtitle={t.language.subtitle}`, `barType='purple'`, testID `language.screen`; `VStack` з `accessibilityRole='radiogroup'` і трьома `LanguageOptionCard` у порядку `LANGUAGE_PREFERENCES`; дотик викликає `setLanguagePreference` і лишає на екрані; додати `<Stack.Screen name='language' />` у `src/app/(tabs)/profile/_layout.tsx`
- [X] T019 [US2] Перекласти `src/app/(tabs)/profile/index.tsx` повністю (заголовки розділів «Застосунок», «Документи», рядки, «Вийти», «Видалити акаунт», тексти `Alert`) і додати рядок «Мова» під «Тема»: `ListRow` з іконкою 🌐 (`RowIcon`), значенням праворуч (`t.language.system` / «Українська» / «English») і шевроном, testID `profile.language`, `onPress={() => router.push('/profile/language')}` через `useRouter()` (патерн navigation.md); група `profile`
- [X] T020 [P] [US2] Перекласти профільні компоненти: `src/views/profile/sign-in-method-row.tsx`, `src/views/profile/confirm-destructive.ts`, `src/views/profile/outage-setup-notice.tsx`, `src/views/account-data/profile-header-skeleton.tsx`, `src/services/profile/format.ts` (`getDisplayName`, підписи способу входу — з `t` параметром); група `account` (`src/i18n/{uk,en}/account.ts`, створена в T004) — не `profile`, щоб не конфліктувати з T019
- [X] T021 [P] [US2] Перекласти `src/app/(tabs)/profile/edit-name.tsx` і `src/app/(tabs)/profile/theme.tsx` (заголовки, підписи, кнопки, помилка імені); групи `editName` (`src/i18n/{uk,en}/edit-name.ts`) і `theme` (`src/i18n/{uk,en}/theme.ts`)
- [X] T022 [US2] Оновити `docs/patterns/pickers.md`: екран «Мова» — другий виняток поряд із «Темою» (окремий екран, а не нативне меню, бо кожен варіант підписаний своєю мовою й екран має артборд у канвасі; дотик застосовує й лишає на екрані); `docs/patterns/test-ids.md` — `language.screen`, `language.option.<value>`, `profile.language`
- [X] T023 [US2] Створити `.claude/skills/ui-check/flows/language.flow`: профіль → «Мова» → «English» (radio checked, навбар «Language», таб «Profile») → «Українська» (одразу «Мова», «Профіль») → «Як у системі» → назад, рядок «Мова · Як у системі»; оновити `.claude/skills/ui-check/flows/profile.flow`, якщо він перевіряє список рядків розділу «Застосунок»

**Checkpoint**: перемикання мови працює; перекладені профіль і таби змінюються одразу.

---

## Phase 4: User Story 1 - Застосунок говорить мовою пристрою (Priority: P1)

**Goal**: усі екрани з таблиці обсягу spec.md англійською при англійській мові застосунку і без змін — при українській.

**Independent Test**: [quickstart.md](quickstart.md), сценарії 1–3, 8–10, 13 — чиста установка з англійською, українською й німецькою мовою системи.

### Онбординг, вхід і спільні компоненти

- [X] T024 [P] [US1] Перекласти онбординг: `src/app/(onboarding)/index.tsx`, `src/views/onboarding/addresses-illustration.tsx`, `src/views/onboarding/readings-illustration.tsx`, `src/views/onboarding/analytics-illustration.tsx` (суми в ілюстраціях — через `format.money`); група `onboarding`
- [X] T025 [P] [US1] Перекласти вхід: `src/app/(auth)/index.tsx`, `src/app/(auth)/sign-in.tsx`, `src/app/(auth)/auth-error.tsx`, `src/views/legal-notice.tsx`, `src/views/splash/app-splash.tsx`; група `auth`
- [X] T026 [P] [US1] Перекласти спільні компоненти: `src/components/navigation-bar/navigation-bar-buttons-row.tsx`, `src/components/navigation-bar/navigation-bar-header.tsx`, `src/components/segment.tsx`, `src/components/themed-text-input.tsx`, `src/components/theme-transition.tsx` (лише видимі тексти й підписи доступності), `src/views/objects/bottom-sheet.tsx`, `src/views/objects/form-footer.tsx`, `src/views/objects/list-card.tsx`, `src/views/objects/undo-toast.tsx`, `src/views/account-data/account-data-offline.tsx`, `src/views/account-data/objects-skeleton.tsx`, `src/views/account-data/analytics-skeleton.tsx`; групи `common` і `errors`

### Обʼєкти й послуги

- [X] T027 [P] [US1] Перекласти список і архів обʼєктів: `src/app/(tabs)/(objects)/index.tsx`, `src/app/(tabs)/(objects)/archive.tsx`, `src/views/object-card.tsx` (підзаголовок — `format.objectSubtitle`, адреса — `format.address`); група `objects`
- [X] T028 [US1] Перекласти форму й підтвердження обʼєкта: `src/app/(tabs)/(objects)/object-form.tsx`, `src/app/(tabs)/(objects)/object-added.tsx`, `src/views/objects/city-picker-sheet.tsx` — назви міст і областей через `format.city` (англійською транслітерація без «м.»), пошук через `matchesCityQuery` (обидві мови), збережений `City` не змінюється (FR-004a)
- [X] T029 [US1] Перекласти екран обʼєкта й послуги: `src/app/(tabs)/(objects)/[objectId]/index.tsx` (місяці — `format.monthTitle`, множина — `plural`), `src/app/(tabs)/(objects)/[objectId]/services.tsx` (тариф — `format.tariff`), `src/app/(tabs)/(objects)/[objectId]/icon-picker.tsx`, `src/constants/service-icons.ts` (`title` → ключ словника, підпис через `t`), `src/constants/billing-mode.ts` (назви й описи режимів → ключі словника)
- [X] T030 [US1] Перекласти форму послуги `src/app/(tabs)/(objects)/[objectId]/service-form.tsx`: підписи полів («Тариф, ₴ за одиницю», «Сума на місяць, ₴», «Ставка за день, ₴», «☀️ День, ₴», «🌙 Ніч, ₴», «💧 Водопостач., ₴» тощо), підказки, помилки, `Alert`; поля тарифів — санітизація й показ з `separators.decimal` (англійською крапка, введена кома → крапка), розбір через `parseMoney` (FR-003a)

### Місяць, показник, сума, рахунок

- [X] T031 [US1] Перекласти екран місяця `src/app/(tabs)/(objects)/[objectId]/[month]/index.tsx` і компоненти `src/views/objects/days-sheet.tsx`, `src/views/objects/month-picker-sheet.tsx` (назви місяців з `t.format.months`), `src/views/objects/confirm-reset-entry.ts` (тексти `Alert` з місяцем у потрібному відмінку — функції словника)
- [X] T032 [US1] Перекласти введення показника: `src/app/(tabs)/(objects)/[objectId]/[month]/reading.tsx`, `src/views/meter/meter-reading-input.tsx` (підказки, помилка «менше попереднього», показ споживання — `format.reading`; поле початкового показника — `sanitizeReadingInput` з `separators.decimal`)
- [X] T033 [US1] Перекласти екран суми `src/app/(tabs)/(objects)/[objectId]/[month]/amount.tsx` і `src/views/amount/amount-input.tsx`: `toAmountSymbols(value, separators)` — ключ символу дробового роздільника лишається `comma`, гліф — `separators.decimal`; роздільник тисяч `sep<n>` — `separators.group` (англійською `,`); санітизація: введені `,` і `.` → `separators.decimal`, «.5»/«,5» → «0.5»/«0,5»; чип «Минулого місяця …» / «<Місяць рік> …», підказки «Введіть суму з платіжки за …», «Без платежу за …», «+… до минулого місяця», `Alert` «Скинути суму за …?» — функції словника з місяцем; анімація символів без змін (патерн amount-input.md)
- [X] T034 [US1] Перекласти рахунок місяця `src/app/(tabs)/(objects)/[objectId]/[month]/bill.tsx` — суми через `format.money`, множина через `plural`
- [X] T035 [US1] Оновити `docs/patterns/amount-input.md` і `docs/patterns/meter-reading.md`: роздільники за мовою (українська — кома й пробіл, англійська — крапка й кома), обидва символи приймаються як дріб, ключ `comma` стабільний незалежно від гліфа

### Аналітика

- [X] T036 [P] [US1] Перекласти аналітику: `src/app/(tabs)/analytics/index.tsx`, `src/app/(tabs)/analytics/details.tsx`, `src/views/analytics/address-row.tsx`, `src/views/analytics/address-sheet.tsx`, `src/views/analytics/date-range-sheet.tsx`, `src/views/analytics/expenses-card.tsx`, `src/views/analytics/month-bars.tsx`, `src/views/analytics/month-row.tsx`, `src/views/analytics/period-button.tsx`; сервіси `src/services/analytics/format.ts` і `src/services/analytics/summary.ts` (`'Усі адреси'`, підзаголовок з містом — `getCityLabel`) — мова або `t` параметром; група `analytics`

### Відключення світла

- [X] T037 [US1] Перекласти вкладку «Світло»: `src/app/(tabs)/(outages)/index.tsx`, `src/views/outages/power-status-card.tsx`, `src/views/outages/day-timeline.tsx`, `src/views/outages/outage-list.tsx`, `src/views/outages/outage-skeleton.tsx`, `src/views/outages/queue-chips.tsx`; тривалості — `format.duration`; `src/services/outages/schedule.ts` — `formatDuration` прибрати на користь `src/i18n/format.ts`, інші тексти — параметром; дані постачальника (назви, повідомлення) — як є
- [X] T038 [US1] Перекласти налаштування «Світла»: `src/app/(tabs)/(outages)/outage-settings.tsx`, `src/views/outages/outage-city-sheet.tsx` (міста — `format.city`, пошук обома мовами), `src/views/outages/start-queue-row-content.tsx`, `src/views/outages/start-queue-row.tsx`, `src/views/outages/start-queue-row.ios.tsx`, `src/views/outages/start-queue-row.android.tsx`, `src/services/outages/setup-status.ts` (тексти статусів → ключі `t.outages.setup…`); міста постачальників у `src/services/outages/providers/svitlo-regions.ts` і `poltavaoblenergo.ts` показуються через `getCityLabel`, самі значення не змінювати
- [X] T039 [US1] Сповіщення мовою застосунку (FR-010a): `src/services/outages/notifications.ts` — `syncOutageNotifications(settings, schedule, language)` і `ensureNotificationPermission(language)` будують `title` («Через … вимкнення світла» / «Power off in …»), `body`, назву каналу Android («Відключення світла» / «Power outages», той самий `CHANNEL_ID`) і тексти `Alert` «Сповіщення вимкнені» зі словника; оновити виклики в `src/providers/outage-provider.tsx` і `src/app/(tabs)/(outages)/outage-settings.tsx`
- [X] T040 [US1] Перепланування при зміні мови: у `src/providers/outage-provider.tsx` ефект на `language` з `usePreferences()` (пропуск першого рендеру) викликає `syncOutageNotifications(поточні налаштування, кешований графік, language).catch(() => {})` — покриває вибір у профілі й зміну мови системи в режимі «Як у системі»; при вимкнених сповіщеннях нічого не планується
- [X] T041 [US1] Оновити `docs/patterns/outage-providers.md`: тексти вкладки й сповіщень за мовою, дані постачальника не перекладаються, міста через `getCityLabel`, перепланування сповіщень при зміні мови

**Checkpoint**: англійською — жодного українського тексту інтерфейсу на всіх екранах; українською — як до фічі.

---

## Phase 5: User Story 3 - Юридичні документи вибраною мовою (Priority: P2)

**Goal**: документи в профілі й на екрані входу відкриваються мовою застосунку.

**Independent Test**: [quickstart.md](quickstart.md), сценарій 11.

- [X] T042 [US3] Переписати `src/views/legal/use-legal-language.ts`: `useLegalLanguage(): LegalLanguage` повертає `useI18n().language` (прибрати власне визначення мови пристрою — воно в `src/i18n/device-language.ts`)
- [X] T043 [US3] Перекласти екрани документів: `src/views/legal/legal-web-document.tsx` (повідомлення про помилку, «Спробувати ще», підписи), `src/app/(tabs)/profile/privacy.tsx`, `src/app/(tabs)/profile/terms.tsx`, `src/app/(auth)/privacy.tsx`, `src/app/(auth)/terms.tsx` (заголовки навбару з `t.legal`); тексти самих документів у `src/constants/legal.ts` не чіпати
- [X] T044 [US3] Оновити `docs/patterns/web-documents.md` (мова документа — мова застосунку, інтерфейс екрана теж нею) і позначити в `specs/016-legal-pages-english/contracts/app-language.md` на початку, що контракт замінено `specs/018-app-localization/contracts/i18n.md`; оновити `.claude/skills/ui-check/flows/legal.flow` і `legal-signin.flow`, якщо вони перевіряють текст навбару

**Checkpoint**: документ і його навбар завжди мовою застосунку.

---

## Phase 6: User Story 4 - Вибір мови в канвасі дизайну (Priority: P3)

**Goal**: у канвасі є рядок «Мова» в профілі й артборди екрана «Мова».

**Independent Test**: [quickstart.md](quickstart.md), розділ «Канвас».

- [X] T045 [US4] Прочитати канвас https://claude.ai/artifact/Px8EEBtJf8LRD97UwbGUjj (`Artifact` `action: "read"`): `project/canvas.json`, `project/More.dc.html`, `project/Theme.dc.html`, `project/ThemeDark.dc.html`, `project/ui.css`
- [X] T046 [US4] Додати в `project/More.dc.html` («16 · Профіль») рядок «🌐 Мова · Як у системі ›» під «Тема» в розділі «Застосунок»; так само в `project/MoreGoogle.dc.html`, `project/MoreDelete.dc.html`, `project/MoreSignOut.dc.html`, `project/MoreStartTab.dc.html`, `project/MoreOutageSetup.dc.html`, `project/MoreLoading.dc.html`, де видно цей розділ
- [X] T047 [US4] Створити `project/Language.dc.html` («16h · Мова») і `project/LanguageDark.dc.html` («16i · Мова — темна») за зразком `Theme.dc.html` / `ThemeDark.dc.html`: навбар «Мова» / «Мова інтерфейсу», три radio-картки «Як у системі» (з підписом поточної мови системи), «Українська», «English», вибрано «Як у системі»; у `project/canvas.json` — записи в `boards` (`x` 5784 і 6266, `y` 4668, `w` 402, `h` 872, `is_interactive: true`) і в `order` після `ThemeDark.dc.html`; опублікувати канвас (read → publish з тим самим `url`)
- [X] T048 [US4] Звірити екран `src/app/(tabs)/profile/language.tsx` і рядок у профілі з новими артбордами (відступи, шрифти, кольори з `ui.css`) і виправити розбіжності в `src/views/profile/language-option-card.tsx`

**Checkpoint**: канвас і застосунок збігаються.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T049 Пошук українського тексту поза словниками: `grep -rnP '^(?!\s*//)(?!\s*\*).*[а-яіїєґА-ЯІЇЄҐ]' src --include='*.ts' --include='*.tsx' | grep -v -e '^src/i18n/' -e '^src/constants/legal.ts' -e '^src/constants/cities.ts'` — кожен збіг або перекласти, або він із дозволених: внутрішній `throw new Error`, регулярні вирази й назви постачальників у `src/services/outages/providers/`, dev-екран `src/app/(tabs)/(objects)/preview.tsx` (SC-001)
- [ ] T050 Перевірити ширину 375 pt обома мовами (iPhone SE / mini у симуляторі): профіль, екран «Мова», форма послуги, сума з довгим числом, аналітика, «Світло», кнопки навбару (патерн navigation-bar-buttons.md); скоротити англійські тексти, що обрізаються (SC-006)
- [X] T051 UI-перевірка flow (SC-001, SC-002): (1) усі наявні flow українською без змін тексту селекторів — `smoke.flow`, `profile.flow`, `theme.flow`, `start-tab.flow`, `meter.flow`, `amount.flow`, `analytics.flow`, `outages.flow`, `archive.flow`, `legal.flow`, `legal-signin.flow`, `sign-out.flow` — регресій немає; (2) створити англійські варіанти з англійськими текстовими селекторами (testID лишаються ті самі) і пройти їх з вибраною в застосунку мовою «English» (перший крок flow — профіль → «Мова» → «English», останній — повернути «Як у системі»): `.claude/skills/ui-check/flows/smoke.en.flow` (таби, список обʼєктів, профіль), `amount.en.flow` (введення «118,4» → у полі «118.4», у місяці «118.40 ₴»), `meter.en.flow` (показник «1,234.56», підказки й помилка англійською); (3) `language.flow` (T023) — перемикання в обидва боки; решта екранів англійською перевіряється вручну за сценаріями 1 і 13 [quickstart.md](quickstart.md); виправити знайдене
- [ ] T052 Ручні сценарії [quickstart.md](quickstart.md) 3, 6, 12, 14 (німецька мова системи, зміна мови системи на Android-емуляторі без перезапуску, перепланування сповіщення, VoiceOver на екрані «Мова») і вимірювання SC-003: покадровий запис екрана (`xcrun simctl io booted recordVideo`, на Android `adb shell screenrecord`) під час дотику по варіанту мови на екрані «Мова» з відкритими під ним «Профілем» і екраном «Аналітика» з даними — від кадру дотику до кадру з новими текстами ≤ 1 с; також сценарій «кілька екранів у стеку»: Обʼєкт → Місяць, перейти в Профіль → Мова, змінити мову, повернутися у вкладку «Обʼєкти» — екрани стеку новою мовою
- [X] T053 Поставити в `specs/018-app-localization/spec.md` **Status**: Implemented і коротко підсумувати українською, що змінилося
- [X] T054 Запустити `npx expo lint` і `npx tsc --noEmit` і виправити всі помилки (принцип VI)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: без залежностей; development build потрібна лише для перевірки `supportedLocales`.
- **Foundational (Phase 2)**: T002 → T004 → T005 → T006 → T007 → T008; T003, T009, T010 паралельно з T004–T007; T011 після T002 і T010; T012 після T005–T007 і T011; T013 після T012; T014–T015 після T012. Блокує всі історії.
- **US2 (Phase 3)**: після Phase 2. MVP — видно перемикання на профілі й табах.
- **US1 (Phase 4)**: після Phase 2; не залежить від US2 (перевіряється мовою системи), але зручніше після US2. Групи екранів незалежні одна від одної.
- **US3 (Phase 5)**: після Phase 2 (T012); незалежна від US1/US2.
- **US4 (Phase 6)**: T045–T047 — у будь-який момент (лише канвас); T048 — після T018–T019.
- **Polish (Phase 7)**: після всіх історій; T054 — останньою.

### Within User Story 1

- T028, T036, T038 залежать від T009 (міста).
- T033 залежить від T007–T008 (роздільники); T035 — після T030, T032, T033.
- T039 → T040 → T041.

### Parallel Opportunities

- Phase 2: T003, T009, T010 разом.
- US2: T017 (`language`), T020 (`account`), T021 (`editName`, `theme`) разом після T016; T019 (`profile`) — після T017.
- US1: T024 (`onboarding`), T025 (`auth`), T026 (`common`, `errors`), T027 (`objects`), T036 (`analytics`) разом — кожна пише лише у файли своїх груп; групи «Обʼєкти» (T027–T030: `objects`, `services`), «Місяць» (T031–T034: `month`, `reading`, `amount`, `bill`), «Відключення» (T037–T040: `outages`, `notifications`) — паралельно між собою, послідовно всередині. Спільний `src/i18n/format.ts` змінює лише Phase 2.
- US3 і US4 (T045–T047) — паралельно з US1.

## Parallel Example: User Story 1

```text
Агент А: T024 онбординг + T025 вхід
Агент Б: T027 → T028 → T029 → T030 (обʼєкти й послуги)
Агент В: T031 → T032 → T033 → T034 → T035 (місяць, показник, сума, рахунок)
Агент Г: T036 аналітика, потім T037 → T038 → T039 → T040 → T041 (світло)
```

## Implementation Strategy

### MVP First

1. Phase 1 + Phase 2 (основа; застосунок поводиться як раніше).
2. Phase 3 (US2): екран «Мова» й перекладені профіль і таби — перемикання видно й перевіряється.
3. **STOP and VALIDATE**: `language.flow`, перезапуск, вихід з акаунта.

### Incremental Delivery

1. US1 групами: онбординг і вхід → обʼєкти → місяць і поля введення → аналітика → світло; після кожної групи — `npx tsc --noEmit` і відповідний flow англійською.
2. US3 — документи.
3. US4 — канвас і звірка.
4. Polish: grep, 375 pt, усі flow обома мовами, lint і typecheck.

## Notes

- Коміт після кожної задачі або логічної групи; коміт, що змінює патерн, містить оновлений файл `docs/patterns/`.
- Українські тексти переносяться в `src/i18n/uk/` дослівно — регресії української версії неприпустимі (SC-002).
- `supportedLocales` (T001) — єдина нативна зміна; решта доставляється OTA.

---

## Phase 8: Convergence

- [X] T055 Узгодити `specs/018-app-localization/contracts/i18n.md` з реалізацією: у типі `I18n` немає поля `plural(count, forms)` — множина береться функціями словника `t.format.plural.<слово>(count)` (як у `src/i18n/index.ts` і `docs/patterns/localization.md`); оновити опис типу й пункт про стабільність обʼєктів per plan: `src/i18n` contract (contradicts)
- [X] T056 Прибрати зашиту локаль у `src/views/objects/section-header.tsx`: `title.toLocaleUpperCase('uk')` → `toLocaleUpperCase(language)` з `useI18n()`, як у `icon-picker.tsx` і `bill.tsx` per Constitution V (partial)

---

## Phase 9: Convergence

- [X] T057 Прибрати зашиту локаль у підписі доступності `src/views/analytics/service-share-bar.tsx`: `s.name.toLocaleLowerCase('uk')` → `toLocaleLowerCase(language)` з `useI18n()`, як у `section-header.tsx` (T056) per Constitution V (partial)

---

## Phase 10: Convergence

- [X] T058 Синхронізувати нативні проєкти з опціями плагіна `expo-localization` з `app.json` (`supportedLocales: ["en", "uk"]`, T001): `android/` і `ios/` є в git і не перегенеровані — в `android/app/src/main/AndroidManifest.xml` немає `locale|layoutDirection` у `configChanges` і `android:localeConfig`, в `ios/utilityledger/Info.plist` немає `CFBundleLocalizations`. На емуляторі Android зміна мови системи в режимі «Як у системі» перестворює Activity і скидає навігацію (з «Профіль → Мова» на «Обʼєкти»). Застосувати зміни плагіна (`npx expo prebuild` або той самий результат), зібрати `npx expo run:android` і перевірити, що після зміни мови системи відкритий екран лишається, а в налаштуваннях Android зʼявився вибір мови застосунку per FR-010, plan: research R4 (partial)
- [X] T059 Не показувати фатальну помилку, коли в збірці немає `ExpoLocalization`: у `src/i18n/device-language.ts` лінивий `require('expo-localization')` у `try/catch` Metro все одно передає в `ErrorUtils.reportFatalError` (`guardedLoadModule`), тож стара development build показує червоний екран «Cannot find native module 'ExpoLocalization'» (у release-збірці це падіння). Перед `require` перевіряти наявність модуля (`requireOptionalNativeModule('ExpoLocalization')` з `expo` або `globalThis.expo?.modules?.ExpoLocalization`) і повертати `'en'`, якщо його немає per spec Edge Cases «збірка без модуля визначення мови не падає» (partial)

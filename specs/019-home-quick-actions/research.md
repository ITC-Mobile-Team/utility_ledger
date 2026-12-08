# Research: Швидкі дії з іконки застосунку

## R1. Модуль для швидких дій

- **Decision**: `expo-quick-actions` (Evan Bacon, MIT), встановлення лише `npx expo install expo-quick-actions`; плагін `"expo-quick-actions"` в `app.json`.
- **Rationale**: в SDK 58 немає офіційного модуля Expo для Home Screen Quick Actions / App Shortcuts (індекс `https://docs.expo.dev/llms.txt` і `https://docs.expo.dev/versions/v58.0.0/` — нічого; `expo-app-intents` — інша фіча). `expo-quick-actions` — модуль Expo Modules API з динамічними діями на iOS і Android: `setItems(items)`, `initial` (дія холодного запуску), `addListener`, `isSupported()`, `maxCount`; хуки `useQuickActionCallback`, `useQuickAction`; іконки iOS через `symbol:<SF Symbol>`, Android — адаптивні іконки з плагіна `androidIcons`.
- **Ризик**: таблиця сумісності README закінчується на SDK 57; npm `latest` — 6.0.2 (оновлено 2026-05-27), `peerDependencies: { expo: "*" }`. `npx expo install` вибере версію; якщо збірка під SDK 58 падає — першою задачею перевірити й зафіксувати робочу версію (`npx expo-doctor`).
- **Обмеження**: `subtitle` лише на iOS — на Android підзаголовок не показується (на Android дія 1 — назва адреси в заголовку; дія 2 — заголовок «Розрахунок · Дім», щоб було видно адресу, FR-006). Рекомендовано ≤ 4 дій — у нас рівно 4. Статичних дій на Android немає — лише динамічні, тож до першого запуску після встановлення меню порожнє (прийнятно).
- **Alternatives considered**: власний config plugin + нативний модуль (більше коду без вигоди); `react-native-quick-actions` (не Expo Modules, застарілий); `useQuickActionRouting` з `expo-quick-actions/router` як є — відкинуто, див. R3.
- **Build**: модуль має нативний код (Swift/Kotlin) — потрібна нова development build (`npx expo run:ios|android` або `eas build --profile development`); не доставляється OTA.

## R2. Іконки дій

- **Decision**: iOS — SF Symbols тих самих розділів, що в таб-барі й `StartTabRow`: адреса — `symbol:building`, розрахунок — `symbol:doc.text` (чек), світло — `symbol:lightbulb`, аналітика — `symbol:chart.xyaxis.line`. Android — 4 адаптивні іконки (`assets/images/quick-actions/*.png`, білий гліф Material `apartment`, `receipt_long`, `lightbulb`, `show_chart` на фоні `#14213A`) через `androidIcons` плагіна.
- **Rationale**: FR-014 — впізнавані іконки, узгоджені з таб-баром (`sf`/`md` у `src/app/(tabs)/_layout.tsx`). Emoji-патерн (`icons.md`) не застосовний: системне меню не малює emoji як іконку; це виключення фіксується в `docs/patterns/quick-actions.md`.

## R3. Перехід за дією і порядок із входом, онбордингом і стартовою вкладкою

- **Decision**: власний модуль `src/services/quick-actions/` + два хуки:
  1. `useQuickActionCapture()` у `RootNavigator` (`src/app/_layout.tsx`): при старті читає `QuickActions.initial`, підписується на `addListener`; якщо зараз `isSignedIn && hasSeenOnboarding` — кладе дію в модульну чергу `pendingQuickAction`, інакше відкидає (FR-012: після входу застосунок відкривається як зазвичай).
  2. `useQuickActionNavigation()` у `src/app/(tabs)/_layout.tsx` поруч з `useOpenStartTab()`: забирає дію з черги й робить перехід. `useOpenStartTab` пропускає стартову вкладку, якщо є дія в черзі (FR-009: дія має пріоритет).
- **Rationale**: таби захищені `Stack.Protected` — перехід до входу неможливий і дає «не знайдено»; `useQuickActionRouting` просто робить `router.push(href)` без урахування guard, стартової вкладки, завантаження даних (тоді адреси ще може не бути) і історії «Назад». Модульний прапорець — той самий підхід, що `startTabHandled`.
- **Очікування даних**: перехід за дією адреси/розрахунку виконується, коли `useLedgerState()` завантажено (після splash, `user-data.md`); якщо адреси за id уже немає або вона архівована — `router.navigate('/')` (список обʼєктів).
- **Навігація** (лише `useRouter()`, патерн `navigation.md`):
  - адреса: `router.navigate({ pathname: '/[objectId]', params: { objectId } })` + `unstable_settings = { anchor: 'index' }` у `src/app/(tabs)/(objects)/_layout.tsx`, щоб під екраном адреси був список (FR-010); `navigate` не дублює вже відкритий екран;
  - розрахунок: `router.dismissTo('/')` у стеку «Обʼєктів», далі `push` адреси, місяця й `bill` (історія розрахунок → місяць → адреса → список);
  - світло: `router.navigate({ pathname: '/(tabs)/(outages)', params: { queue, at } })`; `at` — час дії, щоб повторна дія перевибрала чергу, навіть коли екран уже відкритий;
  - аналітика: `router.navigate('/(tabs)/analytics')`.
- **Alternatives considered**: глибокі посилання `href` у `params` дії + `expo-router` linking — відкинуто з тих самих причин (guard, історія, черга).

## R4. Вибір черги на вкладці «Світло»

- **Decision**: `src/app/(tabs)/(outages)/index.tsx` читає `useLocalSearchParams<{ queue?: string; at?: string }>()`; ефект на зміну `at` викликає `setSelectedQueue(getInitialQueue(settings) ?? firstQueue)` (параметр `queue` лише для журналу/тестів — джерелом правди лишається `getInitialQueue`, FR-007). Без обраних черг вкладка показує свій стан «Обрати чергу».
- **Rationale**: `selectedQueue` — локальний стан, ініціалізований один раз; перемонтування вкладки не гарантоване.

## R5. Де зберігати вибір адреси

- **Decision**: поле `quickActionObjectId: string | null` у документі профілю `users/{uid}` (`ProfileRepository`, `UserProfile`), метод `setQuickActionObject(id | null)`; `null` або відсутнє поле — «Остання додана». Веб — локальний `local-profile-repository.ts` (там швидких дій немає, але тип єдиний).
- **Rationale**: уточнення — в акаунті; профіль уже синхронізується Firestore з офлайн-кешем і мутаціями без очікування сервера (`user-data.md`). Окремий документ `settings/quickActions` — зайва підписка заради одного поля.
- **Видалення акаунта**: документ `users/{uid}` уже видаляється (`account-actions.md`) — додаткових кроків немає.

## R6. Оновлення меню

- **Decision**: компонент `QuickActionsSync` (без UI) усередині `AppProviders` після `ProfileProvider`: обчислює `buildQuickActionItems(...)` з `useLedgerState()`, профілю, `useOutageSettings()`, `useI18n()` і `useAuth()`; викликає `QuickActions.setItems` лише коли змінився серіалізований набір. Без входу — тільки «Світло» й «Аналітика» (дотик веде на вхід: перехід відкидає R3).
- **Rationale**: FR-011 — одне місце, що реагує на всі залежності; порівняння рядка уникає зайвих нативних викликів. На web модуль не підтримується — `index.web.ts` з no-op.

## R7. Рядок у профілі

- **Decision**: `QuickActionObjectRow` у `src/views/profile/` за зразком `StartTabRow` (короткий вибір — нативне меню від рядка, `pickers.md`): iOS — `Menu` + `Picker` (`@expo/ui/swift-ui`), Android — `DropdownMenu` (`@expo/ui/jetpack-compose`); варіанти «Остання додана» і кожна неархівована адреса (emoji + назва). Розміщення — у картці «Налаштування» одразу під «Стартова вкладка»; без неархівованих адрес рядок не рендериться. testID `profile.quickActionObject`.
- **Rationale**: рішення користувача (уточнення 2026-12-08) — нативне меню; у застосунку зазвичай 1–5 адрес, а довший список меню прокручує система.
- **Alternatives considered**: повноекранний вибір як екран стеку з `dismissTo` — відкинуто користувачем.

## R8. Холодний запуск на iOS і латка `expo-quick-actions`

- **Decision**: латати `expo-quick-actions` 6.0.2 через `patch-package` (`patches/expo-quick-actions+6.0.2.patch`, скрипт `postinstall`): `performActionFor`, поки JS ще не підписаний на подію, зберігає дію як `initialAction`; `initial` віддається ліниво (`Property` замість `Constants`).
- **Rationale**: у SDK 58 застосунок працює в scene-життєвому циклі (`ExpoAppSceneDelegate`). Дія, що холодно запускає застосунок, приходить не в launch options, а з `connectionOptions.shortcutItem` — делегат пересилає її в `performActionFor` одразу після старту React Native. Модуль у цей момент лише шле `NotificationCenter`-подію, яку ще ніхто не слухає, а `initial` заповнюється тільки з launch options — тож дія губилась, і відкривалась стартова вкладка (FR-009). Модуля Expo для швидких дій немає (R1), а Expo не має засобу латати нативний код пакета, тому — `patch-package`. Перевірено в iOS Simulator: «Аналітика» і «Розрахунок» з холодного запуску відкривають свої екрани.
- **Android**: та сама латка дає явний тип `Any?` поверненню `setIcon` у `ExpoAppIconModule.kt` (модуль іконки застосунку з того самого пакета): Kotlin у SDK 58 не виводить спільний тип гілок null / String / Boolean, і `:expo-quick-actions:compileDebugKotlin` падає.
- **Alternatives considered**: локальний config plugin, що дописує `SceneDelegate` і повторно шле подію після готовності JS із затримкою — без нової залежності, але залежить від таймінгу; форк пакета — важче оновлювати. При оновленні `expo-quick-actions` перевірити, чи латка ще потрібна й чи накладається (`docs/patterns/quick-actions.md`).

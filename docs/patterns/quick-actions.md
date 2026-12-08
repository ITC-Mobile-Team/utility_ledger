# Швидкі дії з іконки застосунку

Меню довгого натискання на іконку застосунку (iOS Home Screen Quick Actions, Android App Shortcuts). Spec 019.

## Модуль

- `expo-quick-actions` (Evan Bacon, не офіційний модуль Expo: в SDK 58 офіційного немає). Встановлено `npx expo install`, плагін `expo-quick-actions` в `app.json`. Нативний код — нова development build, OTA не доставляється.
- Лише динамічні дії (`setItems`), статичних немає: до першого запуску після встановлення меню порожнє.
- `subtitle` показує лише iOS — на Android його не передаємо, а все важливе кладемо в заголовок.
- Уся робота з модулем — у `src/services/quick-actions/index.ts`; `index.web.ts` — no-op (у вебі меню немає).

## Набір дій

| id | Заголовок | Підзаголовок (iOS) | Коли є | Перехід |
| --- | --- | --- | --- | --- |
| `object` | назва адреси швидких дій | «Внести дані» | ввійшов, є неархівована адреса | `/[objectId]`, під ним список |
| `bill` | iOS «Розрахунок», Android «Розрахунок · Дім» | «Дім · грудень» | ще й є хоч один місяць | список → адреса → місяць → `bill` |
| `outages` | «Світло» (`t.tabs.outages`) | «Черга 3.2» — стартова черга | завжди | `/(tabs)/(outages)?at=<ms>` |
| `analytics` | «Аналітика» (`t.tabs.analytics`) | — | завжди | `/(tabs)/analytics` |

- Порядок фіксований, відсутні дії пропускаються (`buildQuickActionItems` у `items.ts`). Назва адреси — дані користувача, не перекладається; решта текстів — група `quickActions` і наявні ключі.
- **Адреса швидких дій** (`resolveQuickActionTarget` у `target.ts`): вибрана в профілі, якщо вона неархівована, інакше «Остання додана» — неархівована з найбільшим `createdAt`. Вибір, якого вже немає серед неархівованих, з профілю не стирається (адресу можуть повернути з архіву). Місяць розрахунку — останній доданий місяць цієї адреси.
- Іконки: iOS — SF Symbols розділів (`building`, `doc.text`, `lightbulb`, `chart.xyaxis.line`); Android — адаптивні `qa_*` з плагіна (білий гліф Material на `#14213A`), вихідні SVG у `assets/images/quick-actions/source/`, PNG — `scripts/render-icons.swift`. Це виняток із [icons.md](icons.md): системне меню не малює emoji.

## Оновлення меню

`QuickActionsSync` (`src/views/quick-actions-sync.tsx`, у `AppProviders` всередині `ProfileProvider`) збирає дії з авторизації, онбордингу, даних обліку, профілю, налаштувань графіка й мови і викликає `setItems` лише коли змінився серіалізований набір. Без входу чи онбордингу — лише «Світло» й «Аналітика».

## Перехід за дією

1. `useQuickActionCapture` у `RootNavigator` (`src/app/_layout.tsx`) читає дію холодного запуску (раз за процес) і підписується на дії з фону. Якщо таби недоступні (не ввійшов, онбординг) — дія відкидається, застосунок відкривається звичайним потоком. Інакше дія йде в чергу `pending.ts`.

   iOS-латка `patches/expo-quick-actions+6.0.2.patch` (`patch-package`, `postinstall`): у scene-життєвому циклі SDK 58 дія холодного запуску приходить не в launch options, а через `performActionFor` ще до підписки JS, і без латки губиться. Латка зберігає її як `initial`, поки JS не слухає, і читає `initial` ліниво (`Property`). Android-частина тієї самої латки дає явний тип `Any?` поверненню `setIcon` в `ExpoAppIconModule.kt`: Kotlin у SDK 58 не виводить спільний тип (null / String / Boolean), і пакет без латки не компілюється. При оновленні `expo-quick-actions` перевір, чи латка ще потрібна й чи накладається.
2. `useQuickActionNavigation` у `src/app/(tabs)/_layout.tsx` забирає дію з черги, коли дані акаунта завантажено (`useAccountDataStatus().status === 'ready'`), і переходить через `useRouter()` ([navigation.md](navigation.md)). Адреси або місяця вже немає — список обʼєктів чи екран адреси.
3. Викликати після `useOpenStartTab`: та бачить дію в черзі й не відкриває стартову вкладку — дія має пріоритет ([tab-bar.md](tab-bar.md)).
4. «Назад»: `unstable_settings = { anchor: 'index' }` у `(objects)/_layout.tsx` кладе список під екран адреси; розрахунок відкривається `dismissTo('/')` + `push` адреси, місяця й `bill`.
5. «Світло»: параметр `at` змінюється з кожною дією; `(outages)/index.tsx` під час рендеру помічає новий `at` і знову вибирає `getInitialQueue(settings)` — навіть коли вкладка вже відкрита.

## Рядок у профілі

«Адреса для швидких дій» (`QuickActionObjectRow`, `src/views/profile/quick-action-object-row*.tsx`) — під «Стартова вкладка», нативне меню від рядка за [pickers.md](pickers.md): «Остання додана» і неархівовані адреси. Без неархівованих адрес рядка немає. Вибір — поле `quickActionObjectId` профілю (`users/{uid}`, `ProfileRepository.setQuickActionObject`), тож він однаковий на всіх пристроях акаунта. testID `profile.quickActionObject`.

## Перевірка

Меню — лише довгим натисканням на іконку в симуляторі чи на пристрої (з закритого застосунку й з фону); рядок профілю й екрани після переходу — `ui-check`.

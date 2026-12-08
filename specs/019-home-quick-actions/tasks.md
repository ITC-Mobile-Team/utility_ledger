---
description: "Task list for 019-home-quick-actions"
---

# Tasks: Швидкі дії з іконки застосунку

**Input**: Design documents from `specs/019-home-quick-actions/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/quick-actions.md](contracts/quick-actions.md), [quickstart.md](quickstart.md)

**Tests**: автотестів специфікація не вимагає; перевірка — сценарії [quickstart.md](quickstart.md), `ui-check` для екранів застосунку, lint і typecheck.

**Organization**: задачі згруповано за історіями зі spec.md; кожна історія додає свою дію в меню й свою гілку переходу поверх спільної основи (Phase 2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна виконувати паралельно (інші файли, без залежності від незавершених задач)
- **[Story]**: історія зі spec.md (US1–US5)

---

## Phase 1: Setup

**Purpose**: нативний модуль, плагін, іконки

- [X] T001 Встановити модуль `npx expo install expo-quick-actions` (не `npm install`); перевірити `npx expo-doctor` і що збірка під SDK 58 проходить; якщо ні — підібрати й зафіксувати робочу версію в `package.json` і записати її в `specs/019-home-quick-actions/research.md` (R1)
- [X] T002 [P] Створити 4 адаптивні іконки Android (білий гліф Material на прозорому тлі, foreground 432×432 з безпечною зоною 66%) у `assets/images/quick-actions/`: `object.png` (`apartment`), `bill.png` (`receipt_long`), `outages.png` (`lightbulb`), `analytics.png` (`show_chart`) — research R2
- [X] T003 Додати плагін у `app.json` → `expo.plugins`: `["expo-quick-actions", { "androidIcons": { "qa_object": { "foregroundImage": "./assets/images/quick-actions/object.png", "backgroundColor": "#14213A" }, "qa_bill": …, "qa_outages": …, "qa_analytics": … } }]` (без `iosActions` — лише динамічні дії); `ios/` і `android/` вручну не чіпати (CNG). Після цього потрібна нова development build: `npx expo run:ios` / `npx expo run:android`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: обгортка модуля, обчислення адреси, черга дії, синхронізація меню й диспетчер переходу — без конкретних дій

**⚠️ CRITICAL**: історії не починаються, доки фаза не завершена

- [X] T004 [P] Створити `src/services/quick-actions/index.ts`: реекспорт `QuickActions` з `expo-quick-actions` через власні функції `setQuickActionItems(items)`, `getInitialQuickAction()`, `addQuickActionListener(cb)`; тип `QuickActionId = 'object' | 'bill' | 'outages' | 'analytics'`, тип `QuickActionPayload = { id: QuickActionId; params: Record<string, string> }`; іконки: iOS `symbol:building` / `symbol:doc.text` / `symbol:lightbulb` / `symbol:chart.xyaxis.line`, Android `qa_object` / `qa_bill` / `qa_outages` / `qa_analytics` (через `Platform.select`). І `src/services/quick-actions/index.web.ts` з тими самими експортами — no-op (`initial` → `null`, слухач — порожня відписка)
- [X] T005 [P] Створити `src/services/quick-actions/pending.ts`: модульний стан `QuickActionPayload | null` з `setPendingQuickAction` (сповіщає слухачів), `takePendingQuickAction` (повертає й очищає), `hasPendingQuickAction`, `subscribePendingQuickAction(listener) → unsubscribe`; нова дія замінює незабрану (data-model «PendingQuickAction»)
- [X] T006 [P] Додати поле профілю в `src/services/profile/types.ts`: `quickActionObjectId: string | null` у `UserProfile` («`null`/відсутнє — режим «Остання додана»») і метод `setQuickActionObject(id: string | null): Promise<void>` у `ProfileRepository`
- [X] T007 Реалізувати поле в `src/services/profile/firestore-profile-repository.ts` (читання зі знімка: рядок → id, інакше `null`; запис через `write` без очікування сервера, як `setName`) і в `src/services/profile/local-profile-repository.ts` (веб/локально); `syncFromAuth` поле не затирає (залежить від T006)
- [X] T008 [P] Створити `src/services/quick-actions/target.ts`: `resolveQuickActionTarget(state: LedgerState, quickActionObjectId: string | null) → { object: LedgerObject; lastMonth: MonthKey | null } | null` за data-model: кандидати — `state.objects` без `archived`; немає → `null`; вибраний id серед кандидатів → він, інакше кандидат з найбільшим `createdAt` («Остання додана»); `lastMonth` — найпізніший `MonthKey` з `getObjectMonths(state, object.id)` або `null`. Id, якого немає серед неархівованих, **не** стирається з профілю
- [X] T009 [P] Додати групу перекладів `quickActions` у `src/i18n/uk/quick-actions.ts` і `src/i18n/en/quick-actions.ts`, підключити в `src/i18n/uk/index.ts` і `src/i18n/en/index.ts`: лише нові тексти: `objectSubtitle` («Внести дані» / "Add readings"), `billSubtitle(address, month)` («Дім · грудень»), `billWithAddress(address)` («Розрахунок · Дім» / "Bill · Дім", заголовок для Android), `profileRow` («Адреса для швидких дій» / "Quick actions address"), `lastAdded` («Остання додана» / "Last added"), `a11y(value)`; місяць — через наявні формати `format` (patterns/localization.md); заголовки «Розрахунок», «Світло», «Аналітика» не дублювати — брати `t.bill.title`, `t.tabs.outages`, `t.tabs.analytics`
- [X] T010 Створити `src/services/quick-actions/items.ts`: `buildQuickActionItems(input) → QuickActionItem[]` — каркас, що збирає дії в порядку `object`, `bill`, `outages`, `analytics` і пропускає відсутні (FR-002); `input`: `{ t, isAvailable /* ввійшов і онбординг */, target, startQueueLabel }`; гілки конкретних дій додають історії (залежить від T004, T008, T009)
- [X] T011 Створити `src/views/quick-actions-sync.tsx` (компонент без UI): збирає вхід із `useAuth()`, `useOnboarding()`, `useLedgerState()`, `useProfile()`, `useOutageSettings()`, `useI18n()`; викликає `setQuickActionItems` лише коли змінився `JSON.stringify` набору (FR-011); додати `<QuickActionsSync />` у `src/views/app-providers.tsx` всередину `ProfileProvider` (залежить від T010)
- [X] T012 Створити `src/hooks/use-quick-action-capture.ts` і викликати в `RootNavigator` у `src/app/_layout.tsx`: один раз читає `getInitialQuickAction()` і підписується `addQuickActionListener`; якщо `isSignedIn && hasSeenOnboarding` — `setPendingQuickAction(payload)`, інакше відкидає (FR-012, research R3) (залежить від T004, T005)
- [X] T013 Створити `src/hooks/use-quick-action-navigation.ts` і викликати в `src/app/(tabs)/_layout.tsx` перед `useOpenStartTab()`: на монтуванні й при кожній новій дії (`subscribePendingQuickAction` + `takePendingQuickAction`) виконує перехід через `useRouter()` (не глобальний `router`, patterns/navigation.md) за таблицею `id → handler`; невідомий `id` ігнорує; гілки переходів додають історії (залежить від T005, T012)
- [X] T014 Змінити `src/hooks/use-open-start-tab.ts`: якщо `hasPendingQuickAction()` при холодному запуску — позначити `startTabHandled = true` і не відкривати стартову вкладку (FR-009) (залежить від T005)

**Checkpoint**: меню порожнє, але модуль, синхронізація й диспетчер працюють; історії можна робити паралельно

---

## Phase 3: User Story 1 — Швидко внести дані для своєї основної адреси (P1) 🎯 MVP

**Goal**: дія 1 з назвою адреси швидких дій (поки «Остання додана») відкриває екран адреси

**Independent Test**: додати «Дача», потім «Дім» → у меню іконки перша дія «Дім»; з закритого застосунку й з фону вона відкриває екран «Дім», «Назад» → список обʼєктів (quickstart 1–2)

- [X] T015 [US1] Додати гілку `object` у `src/services/quick-actions/items.ts`: показувати, коли `isAvailable && target`; `title` — назва адреси (дані користувача, не перекладається), `subtitle` — `t.quickActions.objectSubtitle` (лише iOS; на Android не передавати), `params: { objectId }`
- [X] T016 [P] [US1] Додати `export const unstable_settings = { anchor: 'index' };` у `src/app/(tabs)/(objects)/_layout.tsx` (як у `(outages)/_layout.tsx`), щоб під екраном адреси завжди був список (FR-010)
- [X] T017 [US1] Додати гілку `object` у `src/hooks/use-quick-action-navigation.ts`: дочекатися завантаження даних акаунта (той самий сигнал, що ховає скелетони, patterns/user-data.md); якщо адреса з `objectId` є й не архівована — `router.navigate({ pathname: '/[objectId]', params: { objectId } })` (без дубля, якщо вже відкрита), інакше `router.navigate('/')`

**Checkpoint**: MVP — дія адреси працює з холодного запуску й з фону

---

## Phase 4: User Story 2 — Подивитися розрахунок для основної адреси (P1)

**Goal**: дія 2 «Розрахунок» відкриває рахунок останнього доданого місяця тієї ж адреси

**Independent Test**: адреса «Дім» з місяцем «грудень» → дія «Розрахунок» відкриває рахунок за грудень; «Назад» → місяць → адреса → список; адреса без місяців → дії немає (quickstart 3)

- [X] T018 [US2] Додати гілку `bill` у `src/services/quick-actions/items.ts`: показувати, коли `isAvailable && target?.lastMonth`; `title` — на iOS `t.bill.title`, на Android `t.quickActions.billWithAddress(назва адреси)` (FR-006), `subtitle` — `t.quickActions.billSubtitle(назва адреси, місяць за мовою)` (лише iOS), `params: { objectId, month }`
- [X] T019 [US2] Додати гілку `bill` у `src/hooks/use-quick-action-navigation.ts`: після завантаження даних перевірити адресу й місяць (немає — `router.navigate('/')` або екран адреси, якщо місяця вже немає); інакше `router.dismissTo('/')` у стеку «Обʼєктів», потім `push` `/[objectId]`, `/[objectId]/[month]`, `/[objectId]/[month]/bill` (історія розрахунок → місяць → адреса → список, FR-010) (залежить від T016)

---

## Phase 5: User Story 3 — Перевірити графік світла для своєї черги (P2)

**Goal**: дія «Світло» відкриває вкладку з вибраною стартовою чергою

**Independent Test**: черги 1.1 і 3.2, стартова 3.2, на вкладці вибрана 1.1 → дія «Світло» вибирає 3.2; без черг — стан «Обрати чергу» (quickstart 4)

- [X] T020 [P] [US3] Додати гілку `outages` у `src/services/quick-actions/items.ts`: показувати завжди; `title` — `t.tabs.outages`, `subtitle` — `t.outages.queue(getInitialQueue(settings))`, якщо черги обрано (лише iOS, FR-007); `params: {}`
- [X] T021 [P] [US3] Змінити `src/app/(tabs)/(outages)/index.tsx`: читати `useLocalSearchParams<{ at?: string }>()`; ефект на зміну `at` викликає `setSelectedQueue(getInitialQueue({ queues, startQueue }) ?? firstQueue)` (FR-007, research R4); стан «Обрати чергу» без змін
- [X] T022 [US3] Додати гілку `outages` у `src/hooks/use-quick-action-navigation.ts`: `router.navigate({ pathname: '/(tabs)/(outages)', params: { at: String(Date.now()) } })` (залежить від T021)

---

## Phase 6: User Story 4 — Вибрати адресу швидких дій у профілі (P2)

**Goal**: рядок «Адреса для швидких дій» з нативним меню: «Остання додана» або конкретна адреса; вибір в акаунті

**Independent Test**: вибрати «Дача» → меню іконки показує «Дача» і після додавання нової адреси; заархівувати «Дача» → «Остання додана»; без адрес рядка немає; на другому пристрої той самий вибір (quickstart 6–7, 10)

- [X] T023 [US4] Передати `profile?.quickActionObjectId ?? null` у `resolveQuickActionTarget` у `src/views/quick-actions-sync.tsx` (до цього — `null`)
- [X] T024 [P] [US4] Створити `src/views/profile/quick-action-object-row-content.tsx` за зразком `start-tab-row-content.tsx`: `RowIcon` з іконкою адреси й фоном за `docs/patterns/icons.md` (як інші рядки профілю), заголовок `t.quickActions.profileRow`, значення праворуч — `t.quickActions.lastAdded` або emoji + назва вибраної адреси, шеврон `Chevron`; спільні стилі й тип пропсів `{ objects: LedgerObject[]; value: string | null; onChange(id: string | null) }`
- [X] T025 [P] [US4] Створити `src/views/profile/quick-action-object-row.ios.tsx`: `Menu` + `Picker` (`@expo/ui/swift-ui`, `pickerStyle('inline')`, `tag`) як `start-tab-row.ios.tsx`; перший пункт «Остання додана» (тег `'last'`), далі неархівовані адреси в порядку списку обʼєктів; `accessibilityIdentifier('profile.quickActionObject')`, `accessibilityLabel(t.quickActions.a11y(value))` (залежить від T024)
- [X] T026 [P] [US4] Створити `src/views/profile/quick-action-object-row.android.tsx` (`DropdownMenu` з `@expo/ui/jetpack-compose`, галочка біля поточного, `Pressable` з `testID='profile.quickActionObject'`) і `src/views/profile/quick-action-object-row.tsx` (fallback як `start-tab-row.tsx`); експорт у `src/views/profile/index.ts` (залежить від T024)
- [X] T027 [US4] Додати рядок у `src/app/(tabs)/profile/index.tsx` під `StartTabRow`: показувати лише коли є неархівовані адреси; `value` — `quickActionObjectId`, лише якщо він серед неархівованих, інакше `null` («Остання додана»); `onChange` → `useProfileRepository().setQuickActionObject(id)` (застосовується одразу)
- [X] T028 [US4] Оновити канвас ([docs/design.md](../../docs/design.md)): на артбордах «16 · Профіль» і його темній версії додати рядок «Адреса для швидких дій» зі значенням «Остання додана» під «Стартова вкладка»; звірити верстку T024–T027 з артбордом

---

## Phase 7: User Story 5 — Відкрити аналітику (P3)

**Goal**: дія «Аналітика» відкриває вкладку «Аналітика»

**Independent Test**: з закритого застосунку й з фону дія відкриває вкладку «Аналітика» (quickstart 5)

- [X] T029 [P] [US5] Додати гілку `analytics` у `src/services/quick-actions/items.ts`: показувати завжди; `title` — `t.tabs.analytics`, без підзаголовка
- [X] T030 [US5] Додати гілку `analytics` у `src/hooks/use-quick-action-navigation.ts`: `router.navigate('/(tabs)/analytics')`

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T031 [P] Створити патерн `docs/patterns/quick-actions.md` (модуль і чому не офіційний, набір дій і умови показу, адреса з профілю, черга дії й guard входу, пріоритет над стартовою вкладкою, навігація з історією, SF Symbols/Android-іконки як виключення з `icons.md`, subtitle лише iOS, потрібна development build) і додати рядок в індекс `docs/patterns/README.md`
- [X] T032 [P] Доповнити `docs/patterns/tab-bar.md` («Стартова вкладка»: швидка дія має пріоритет) і `docs/patterns/pickers.md` (короткий вибір — ще й адреса швидких дій)
- [X] T033 [P] Перевірити рядок профілю скілом `ui-check` за testID `profile.quickActionObject` (схема `docs/patterns/test-ids.md`): відкриття меню, вибір адреси, повернення «Остання додана»
- [ ] T034 Пройти сценарії `specs/019-home-quick-actions/quickstart.md` на iOS Simulator і Android (меню — довгим натисканням на іконку); у т.ч. зміну мови (англійські тексти, назва адреси без змін), вихід з акаунта (лише «Світло», «Аналітика», дотик → вхід), Android-заголовок «Розрахунок · Дім»; заміряти час від дотику до відкритого екрана з холодного запуску на обох платформах — ≤ 3 с (SC-001), результат записати в підсумок spec.md
- [ ] T035 Запустити `npx expo lint` і `npx tsc --noEmit`, виправити всі помилки; після цього поставити в `specs/019-home-quick-actions/spec.md` **Status**: Implemented з коротким підсумком

---

## Dependencies & Execution Order

- **Setup (T001–T003)** → **Foundational (T004–T014)** → історії.
- **US1 (T015–T017)** — MVP; T016 потрібен і для US2.
- **US2 (T018–T019)** залежить від T016; інакше незалежна.
- **US3 (T020–T022)**, **US4 (T023–T028)**, **US5 (T029–T030)** — незалежні між собою й від US1/US2.
- Гілки в `items.ts` і `use-quick-action-navigation.ts` торкаються тих самих файлів — у межах кількох історій їх правлять послідовно.
- **Polish (T031–T035)** — після всіх історій; T035 останній.

## Parallel Example

```text
Phase 2: T004, T005, T006, T008, T009 — паралельно; далі T007, T010 → T011; T012 → T013; T014.
US4:     T024 → (T025 ‖ T026) → T027; T028 паралельно з кодом.
US3:     T020 ‖ T021 → T022.
Polish:  T031 ‖ T032 ‖ T033 → T034 → T035.
```

## Implementation Strategy

1. **MVP**: Setup + Foundational + US1 — меню з дією адреси (остання додана), перевірка з холодного запуску й фону на новій development build.
2. Додати US2 (розрахунок) — обидві P1-дії.
3. US3 і US5 — системні вкладки; US4 — вибір адреси в профілі й канвас.
4. Polish: патерни, повний quickstart на iOS і Android, lint і typecheck, коміт після кожної фази.

---

## Phase 9: Convergence

- [X] T036 CRITICAL: Пояснити в `specs/019-home-quick-actions/plan.md` (Technical Context / Constitution Check) і `research.md` нову сторонню dev-залежність `patch-package` і латку `patches/expo-quick-actions+6.0.2.patch`: у scene-життєвому циклі SDK 58 дія холодного запуску на iOS приходить через `performActionFor` до підписки JS і губиться; модуля Expo для швидких дій немає, тож латаємо `expo-quick-actions` (лінивий `initial`, збереження дії до підписки); зміна нативна — потрібна нова development build per Constitution I (contradicts)

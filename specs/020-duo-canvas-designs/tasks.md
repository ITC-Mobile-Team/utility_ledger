---

description: "Task list for 020-duo-canvas-designs"
---

# Tasks: Дизайни для iPhone Duo в канвасі

**Input**: `specs/020-duo-canvas-designs/` — plan.md, spec.md, research.md, data-model.md, contracts/canvas-duo-page.md, quickstart.md

**Tests**: автотестів немає (фіча лише дизайнова); перевірка — огляд за `quickstart.md` наприкінці кожної історії.

**Organization**: історії зі spec.md — US1 (P1) головні екрани в ландшафті, US2 (P2) портрет і Split View, US3 (P3) службові стани.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна паралельно (інші файли, без залежностей). Публікації в канвас — завжди послідовні (кожна потребує `base_version` попередньої), тож артборди [P] не позначаються.
- Шлях `project/…` — файл канвасу (артефакт `b9db698d-baac-49f4-9019-27714a977072`, `docs/design.md`); `<root>` — робоча тека `duo-canvas/` у scratchpad сесії, файл канвасу лежить у `<root>/project/…`.

## Правила для кожного артборда (застосовуються в усіх задачах US1–US3)

1. Перед написанням прочитати телефонні артборди-джерела, названі в задачі (`read_file`, `project/<Стем>.dc.html`), і взяти з них тексти, класи `ui.css`, іконки й емодзі без змін.
2. Розмітка за контрактом: `<head>` з `./support.js`, `./ui.css`, `./duo.css`; у `<helmet>` — Google Fonts Onest + JetBrains Mono, як у телефонних; корінь `.duo` фіксованого розміру стану (ландшафт 890 × 626, портрет 626 × 890, Split View 890 × 626); `data-props`: `dark` (типово `false`), `showFold` (типово `true`), `$preview` = розмір; пунктир згину — `.fold` (x = 445) або `.fold-h` (y = 445) у `<sc-if value="{{showFold}}">`.
3. Згин: у зоні ±16 pt від лінії 445 немає тексту, полів, кнопок, іконок (FR-006); у портреті там лише проміжок між блоками (FR-004); аркуші, пікери, діалоги — над панеллю-власником у ландшафті, у верхній половині в портреті (FR-011).
4. Навігація: ландшафт і портрет — `.duo-rail` 72 pt ліворуч з чотирма вкладками телефонного `.tabbar` (Обʼєкти, Світло, Аналітика, Профіль), активна — вкладка флоу; Split View — застосунок 445 pt з телефонним компонуванням і нижнім `.tabbar`, права половина — `.split-other` з підписом «Інший застосунок».
5. Посилання (`href`) — лише на артборди того самого стану (`DuoL_` → `DuoL_` тощо): вкладки → головний артборд вкладки; рядок списку → артборд, де права панель показує цей рядок; «Назад» → попередній рівень. Посилання на ще не створений артборд допускається — він зʼявиться в цій же фічі. Реалізація: посилання всередині вбудованих (`dc-import`) панелей вимкнено в `duo.css`, переходи — через бічні вкладки (research R6).
6. Назва (`title`) — `<номер(и)> · <назва телефонного екрана> — Duo <ландшафт|портрет|Split View>`, напр. `05 + 08 · Обʼєкти й місяці — Duo ландшафт` (FR-009).
7. Публікація: записати ОДИН файл → перечитати `project/canvas.json` і додати запис `boards` (`page: "duo"`, `is_interactive: true`, `title`, `w`, `h`, `x`/`y` з `<root>/layout.json`) і шлях у кінець `order`, не змінюючи інших ключів → `publish_files` з цими двома файлами, `mode: "patch"`, `shared_live: "public"`, `artifact_title: "Utility Ledger — авторизація та обʼєкти"`. Лише потім наступний артборд. Конфлікт версії — перечитати й повторити.
8. Перед публікацією звірити суми висот/ширин блоків з розміром кореня (текст не обрізаний, не налазить, `{{…}}` веде в `renderVals()`).

---

## Phase 1: Setup

**Purpose**: правила типу, джерела стилю, базова копія для перевірки SC-004, карта позицій.

- [X] T001 Прочитати довідки типу Design (`describe_type` для `bcd2878f-a88d-4094-a616-8e39d8a5fd8a`: `artifact-type/reference/format.md`, `artifact-type/reference/craft.md`) і `project/ui.css` канвасу; виписати класи `.screen`, `.hero`, `.tabbar`, `.tab`, `.card`, `.section`, `.tiles`, `.row-*`, змінні кольорів — для `project/duo.css`
- [X] T002 [P] Зберегти поточний `project/canvas.json` і версії файлів з `list_files` у `<root>/baseline/canvas.json` і `<root>/baseline/files.json` — для перевірки SC-004 (quickstart, крок 4)
- [X] T003 Згенерувати `<root>/layout.json` — мапу `шлях → {title, x, y, w, h}` для всіх 118 артбордів з інвентарю `specs/020-duo-canvas-designs/contracts/canvas-duo-page.md`: крок колонки `w + 80`, крок ряду `h + 120`; ландшафт — 9 рядів від y = 1000 (890 × 626), портрет — 10 рядів від y = 8300 (626 × 890), Split View — 1 ряд на y = 19000 (890 × 626); порядок у ряді — як у таблицях контракту; назви — за правилом 6

---

## Phase 2: Foundational

**Purpose**: стилі Duo, сторінка й нотатки — без них жоден артборд не публікується.

**⚠️ CRITICAL**: артборди US1–US3 — лише після цієї фази.

- [X] T004 Написати `<root>/project/duo.css` з класами контракту: `.duo` (корінь, `position: relative`, фон `var(--bg)`), `.duo-rail` (72 pt, вертикальні вкладки з іконкою над підписом, стилі активної — як `.tab.on`), `.pane`, `.pane-left`, `.pane-right` (межа на 445, тонка лінія `var(--line)`), `.pane-hint` (центрована іконка + текст «Виберіть …» у стилі порожніх станів), `.fold` / `.fold-h` (1 px пунктир акцентного кольору поверх, `pointer-events: none`), `.split-other` (нейтральна поверхня `var(--surface-2)` з підписом), `.status-gap` (32 pt), `.home-gap` (20 pt); темна тема — через ті самі змінні `ui.css`
- [X] T005 Оновити `<root>/project/canvas.json` (свіжо прочитаний): `pages` += `{"id":"duo","name":"iPhone Duo"}`; `notes` += `duoRules` (стікер x 0, y 0, w 640, `page: "duo"`; текст — правила FR-004/005/006/011/012/013: дві панелі в ландшафті й пари панелей, портрет однією панеллю з проміжком на згині, бічні вкладки 72 pt, ±16 pt від згину, Split View — телефонне компонування, одноколонкові екрани на дві половини, порожній стан праворуч, діалоги над своєю панеллю), `duoClosed` (стікер x 720, y 0, w 560: закритий стан = телефонні артборди сторінки «Світла тема»; зовнішній екран 466 × 678 pt), `duoLand` / `duoPort` / `duoSplit` (`kind: "title1"`, y 700 / 8000 / 18700, `maxW` = ширина найдовшого ряду секції); опублікувати разом з `project/duo.css` (правило 7, без артборда)

**Checkpoint**: сторінка «iPhone Duo» є, на ній стікери й заголовки секцій.

---

## Phase 3: User Story 1 — Головні екрани на розгорнутому Duo (Priority: P1) 🎯 MVP

**Goal**: головні екрани кожної вкладки в ландшафті: дві панелі обабіч вертикального згину, бічні вкладки (16 артбордів).

**Independent Test**: ряди секції «Відкритий — ландшафт»: для кожної вкладки є артборд з двома панелями, межа збігається з пунктиром згину, на згині нічого немає; у Prototype рядок адреси перемикає праву панель.

- [X] T006 [US1] Обʼєкти (джерела `Properties.dc.html`, `Property.dc.html`): `project/DuoL_Properties.dc.html` (05 ліворуч з виділеною першою адресою | 08 цієї адреси), `project/DuoL_PropertiesNoSelection.dc.html` (05 | `.pane-hint` «Виберіть адресу»)
- [X] T007 [US1] Обʼєкт і місяць (джерела `Property.dc.html`, `PropertyMonth.dc.html`): `project/DuoL_PropertyMonth.dc.html` (08 з виділеним місяцем | 09)
- [X] T008 [US1] Показник і розрахунок (джерела `PropertyMonth.dc.html`, `MonthAddReading.dc.html`, `MonthCalculation.dc.html`): `project/DuoL_MonthAddReading.dc.html` (09 | 10), `project/DuoL_MonthCalculation.dc.html` (09 | 11)
- [X] T009 [US1] Послуги обʼєкта (джерела `Property.dc.html`, `PropertyMeters.dc.html`, `PropertyAddMeter.dc.html`): `project/DuoL_PropertyMeters.dc.html` (08 | 12), `project/DuoL_PropertyAddMeter.dc.html` (12 | 13)
- [X] T010 [US1] Аналітика (джерела `Analytics.dc.html`, `AnalyticsDetail.dc.html`): `project/DuoL_Analytics.dc.html` (14 графік і місяці | 15)
- [X] T011 [US1] Світло (джерела `Outage.dc.html`, `OutageSettings.dc.html`): `project/DuoL_Outage.dc.html` (20 графік черги | 21b налаштування черг)
- [X] T012 [US1] Профіль (джерела `More.dc.html`, `Theme.dc.html`, `Language.dc.html`, `EditName.dc.html`): `project/DuoL_MoreTheme.dc.html` (16 | 16d), `project/DuoL_MoreLanguage.dc.html` (16 | 16h), `project/DuoL_MoreEditName.dc.html` (16 | 17), `project/DuoL_MoreNoSelection.dc.html` (16 | `.pane-hint` «Виберіть налаштування»)
- [X] T013 [US1] Одноколонкові на дві половини (джерела `Auth.dc.html`, `Onboarding.dc.html`, `Privacy.dc.html`): `project/DuoL_Auth.dc.html` (заголовок і опис | кнопки входу), `project/DuoL_Onboarding.dc.html` (ілюстрація | текст і кнопки), `project/DuoL_Privacy.dc.html` (заголовок і зміст | текст); без бічних вкладок — як на телефоні цих екранів немає таб-бару
- [X] T014 [US1] Перевірити US1 за `specs/020-duo-canvas-designs/quickstart.md` (кроки 3 і 6 для `DuoL_`): згин, бічні вкладки, переходи; довгі назви адрес і великі суми обрізаються за телефонними правилами й не заходять на згин; виправити знайдене одним проходом і однією публікацією на артборд

**Checkpoint**: MVP — ландшафт головних екранів готовий і клікабельний.

---

## Phase 4: User Story 2 — Портрет і Split View (Priority: P2)

**Goal**: головні екрани в портреті (одна панель, проміжок на горизонтальному згині, бічні вкладки) — 10 артбордів; Split View — 10 артбордів (FR-013).

**Independent Test**: у секції «Відкритий — портрет» — артборд для кожного головного екрана, на y = 445 лише проміжок; у секції «Split View» — 10 артбордів, застосунок рівно на лівій половині з нижнім таб-баром.

- [X] T015 [US2] Портрет, флоу обʼєктів (джерела `Properties.dc.html`, `Property.dc.html`, `PropertyMonth.dc.html`): `project/DuoP_Properties.dc.html`, `project/DuoP_Property.dc.html`, `project/DuoP_PropertyMonth.dc.html`
- [X] T016 [US2] Портрет (джерела `MonthAddReading.dc.html`, `MonthCalculation.dc.html`, `PropertyMeters.dc.html`): `project/DuoP_MonthAddReading.dc.html`, `project/DuoP_MonthCalculation.dc.html`, `project/DuoP_PropertyMeters.dc.html`
- [X] T017 [US2] Портрет (джерела `Analytics.dc.html`, `Outage.dc.html`, `More.dc.html`, `Auth.dc.html`): `project/DuoP_Analytics.dc.html`, `project/DuoP_Outage.dc.html`, `project/DuoP_More.dc.html`, `project/DuoP_Auth.dc.html` (без бічних вкладок)
- [X] T018 [US2] Split View (джерела ті самі, що T015–T016): `project/DuoS_Properties.dc.html`, `project/DuoS_Property.dc.html`, `project/DuoS_PropertyMonth.dc.html`, `project/DuoS_MonthAddReading.dc.html`, `project/DuoS_MonthCalculation.dc.html`
- [X] T019 [US2] Split View (джерела ті самі, що T016–T017): `project/DuoS_PropertyMeters.dc.html`, `project/DuoS_Analytics.dc.html`, `project/DuoS_Outage.dc.html`, `project/DuoS_More.dc.html`, `project/DuoS_Auth.dc.html` (без таб-бару, як на телефоні)
- [ ] T020 [US2] Перевірити US2 за `quickstart.md` (кроки 3 і 6 для `DuoP_` і `DuoS_`); виправити знайдене

**Checkpoint**: усі три розгорнуті стани мають головні екрани.

---

## Phase 5: User Story 3 — Усі стани екранів (Priority: P3)

**Goal**: службові стани FR-007 у ландшафті (36) і портреті (46).

**Independent Test**: для кожного стану з таблиці FR-007 є артборд у ландшафті й портреті; порожні стани в ландшафті — праворуч при лівій панелі із заголовком і «Додати»; аркуші — над своєю панеллю.

### Ландшафт

- [ ] T021 [US3] Обʼєкти (джерела `PropertiesEmpty`, `PropertiesLoading`, `PropertiesOffline`, `Archive`, `ArchiveEmpty`, `PropertyArchived`, `AddProperty`, `AddPropertyCity`, `AddressAdded`, `Properties` `.dc.html`): `project/DuoL_PropertiesEmpty.dc.html`, `project/DuoL_PropertiesLoading.dc.html`, `project/DuoL_PropertiesOffline.dc.html`, `project/DuoL_Archive.dc.html`, `project/DuoL_ArchiveEmpty.dc.html`, `project/DuoL_AddProperty.dc.html`, `project/DuoL_AddPropertyCity.dc.html`, `project/DuoL_AddressAdded.dc.html` — панелі за інвентарем контракту
- [ ] T022 [US3] Обʼєкт і місяць (джерела `PropertyEmpty`, `PropertyMonthEmpty`, `PropertyMonthDays`, `PropertyMonthPicker`, `PropertyMonthSwipe`, `PropertyMonthResetConfirm`, `PropertyMonthResetDone`, `Property` `.dc.html`): `project/DuoL_PropertyEmpty.dc.html`, `project/DuoL_PropertyMonthEmpty.dc.html`, `project/DuoL_PropertyMonthDays.dc.html`, `project/DuoL_PropertyMonthPicker.dc.html`, `project/DuoL_PropertyMonthSwipe.dc.html`, `project/DuoL_PropertyMonthResetConfirm.dc.html`, `project/DuoL_PropertyMonthResetDone.dc.html`
- [ ] T023 [US3] Показник і сума (джерела `MonthReadingTyping`, `MonthReadingError`, `MonthEditReading`, `BillAmount`, `PropertyMonth` `.dc.html`): `project/DuoL_MonthReadingTyping.dc.html`, `project/DuoL_MonthReadingError.dc.html`, `project/DuoL_MonthEditReading.dc.html`, `project/DuoL_BillAmount.dc.html`
- [ ] T024 [US3] Розрахунок і послуги (джерела `MonthCalculationEmpty`, `MonthCalculationOpen`, `PropertyMetersEmpty`, `PropertyMetersSwipe`, `EmojiPicker` `.dc.html`): `project/DuoL_MonthCalculationEmpty.dc.html`, `project/DuoL_MonthCalculationOpen.dc.html`, `project/DuoL_PropertyMetersEmpty.dc.html`, `project/DuoL_PropertyMetersSwipe.dc.html`, `project/DuoL_EmojiPicker.dc.html`
- [ ] T025 [US3] Аналітика і світло (джерела `AnalyticsEmpty`, `AnalyticsLoading`, `AnalyticsPickerStart`, `AnalyticsAddressSheet`, `OutageEmpty`, `OutageSettingsEmpty`, `OutageLoading`, `OutageTomorrow`, `OutageCityMissing` `.dc.html`): `project/DuoL_AnalyticsEmpty.dc.html`, `project/DuoL_AnalyticsLoading.dc.html`, `project/DuoL_AnalyticsPickerStart.dc.html`, `project/DuoL_AnalyticsAddressSheet.dc.html`, `project/DuoL_OutageEmpty.dc.html`, `project/DuoL_OutageLoading.dc.html`, `project/DuoL_OutageTomorrow.dc.html`, `project/DuoL_OutageCityMissing.dc.html`
- [ ] T026 [US3] Профіль і помилка входу (джерела `MoreLoading`, `MoreSignOut`, `MoreDelete`, `AuthError` `.dc.html`): `project/DuoL_MoreLoading.dc.html`, `project/DuoL_MoreSignOut.dc.html`, `project/DuoL_MoreDelete.dc.html`, `project/DuoL_AuthError.dc.html`

### Портрет

- [X] T027 [US3] Обʼєкти й обʼєкт (джерела однойменні телефонні): `project/DuoP_PropertiesEmpty.dc.html`, `project/DuoP_PropertiesLoading.dc.html`, `project/DuoP_PropertiesOffline.dc.html`, `project/DuoP_Archive.dc.html`, `project/DuoP_ArchiveEmpty.dc.html`, `project/DuoP_AddProperty.dc.html`, `project/DuoP_AddPropertyCity.dc.html`, `project/DuoP_AddressAdded.dc.html`, `project/DuoP_PropertyEmpty.dc.html`, `project/DuoP_PropertyArchived.dc.html`
- [X] T028 [US3] Місяць (джерела однойменні): `project/DuoP_PropertyMonthEmpty.dc.html`, `project/DuoP_PropertyMonthDays.dc.html`, `project/DuoP_PropertyMonthPicker.dc.html`, `project/DuoP_PropertyMonthSwipe.dc.html`, `project/DuoP_PropertyMonthResetConfirm.dc.html`, `project/DuoP_PropertyMonthResetDone.dc.html`
- [X] T029 [US3] Показник, розрахунок, послуги (джерела однойменні): `project/DuoP_MonthReadingTyping.dc.html`, `project/DuoP_MonthReadingError.dc.html`, `project/DuoP_MonthEditReading.dc.html`, `project/DuoP_BillAmount.dc.html`, `project/DuoP_MonthCalculationEmpty.dc.html`, `project/DuoP_MonthCalculationOpen.dc.html`, `project/DuoP_PropertyMetersEmpty.dc.html`, `project/DuoP_PropertyMetersSwipe.dc.html`, `project/DuoP_PropertyAddMeter.dc.html`, `project/DuoP_EmojiPicker.dc.html`
- [X] T030 [US3] Аналітика і світло (джерела однойменні): `project/DuoP_AnalyticsEmpty.dc.html`, `project/DuoP_AnalyticsLoading.dc.html`, `project/DuoP_AnalyticsPickerStart.dc.html`, `project/DuoP_AnalyticsAddressSheet.dc.html`, `project/DuoP_AnalyticsDetail.dc.html`, `project/DuoP_OutageEmpty.dc.html`, `project/DuoP_OutageLoading.dc.html`, `project/DuoP_OutageTomorrow.dc.html`, `project/DuoP_OutageCityMissing.dc.html`, `project/DuoP_OutageSettingsEmpty.dc.html`, `project/DuoP_OutageSettings.dc.html`
- [X] T031 [US3] Профіль і одноколонкові (джерела однойменні): `project/DuoP_MoreLoading.dc.html`, `project/DuoP_MoreSignOut.dc.html`, `project/DuoP_MoreDelete.dc.html`, `project/DuoP_EditName.dc.html`, `project/DuoP_Theme.dc.html`, `project/DuoP_Language.dc.html`, `project/DuoP_AuthError.dc.html`, `project/DuoP_Onboarding.dc.html`, `project/DuoP_Privacy.dc.html`
- [ ] T032 [US3] Перевірити US3 за `quickstart.md` (кроки 2, 3, 5): 52 `DuoL_`, 56 `DuoP_`, 10 `DuoS_`; кожен стем контракту є; згин; довгі назви адрес і великі суми обрізаються за телефонними правилами й не заходять на згин; пошук за номером; виправити знайдене

**Checkpoint**: сторінка повна за FR-007 і FR-013.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T033 [P] Створити `docs/patterns/duo-layout.md`: стани пристрою (розміри 890 × 626 / 626 × 890 pt, згин на 445), пари панелей у ландшафті (FR-012), портрет однією панеллю з проміжком на згині, бічні вкладки 72 pt / нижній таб-бар у Split View, зона ±16 pt, одноколонкові екрани на дві половини, порожній стан праворуч, аркуші й діалоги над своєю панеллю, посилання на сторінку «iPhone Duo» канвасу; додати рядок в індекс `docs/patterns/README.md` (FR-014). Тексти правил мають збігатися зі стікером `duoRules` (T005)
- [ ] T034 [P] Доповнити `docs/design.md` абзацом про сторінку «iPhone Duo»: що на ній (ландшафт, портрет, Split View, правила в стікері), назви файлів `DuoL_`/`DuoP_`/`DuoS_`, що закритий стан = телефонні артборди
- [ ] T035 Пройти весь `specs/020-duo-canvas-designs/quickstart.md`, зокрема крок 4 (SC-004): порівняти поточний `canvas.json` і версії файлів з `<root>/baseline/` — змінилися лише записи `page: "duo"`, нотатки `duo*`, `pages` і хвіст `order`; телефонні артборди й `project/ui.css` не змінилися; крок 7 (стікер правил відповідає на всі питання компонування)
- [ ] T036 Запустити `npx expo lint` і `npx tsc --noEmit`, виправити помилки; поставити в `specs/020-duo-canvas-designs/spec.md` **Status**: Implemented з коротким підсумком; видалити робочу теку `<root>` у scratchpad

---

## Dependencies & Execution Order

- **Setup (T001–T003)** → **Foundational (T004–T005)** → історії.
- **US1 (T006–T014)** — MVP, першою.
- **US2 (T015–T020)** і **US3 (T021–T032)** залежать лише від Foundational; посилання на артборди іншої історії допустимі наперед (правило 5). Виконуються після US1 за пріоритетом.
- Усі публікації послідовні (одна `base_version`); паралельно можна лише готувати текст наступного артборда, поки не надіслано попередній, — але писати файл лише після надсилання попереднього (правило типу).
- **Polish (T033–T036)** — після всіх історій; T033 і T034 можна будь-коли після T005 (коміт разом із `tasks.md`); T036 — останній.
- Коміт `tasks.md` (позначки виконаних задач) і `docs/design.md` — після кожної фази.

## Parallel Example

```text
Setup:  T001 ‖ T002 → T003
Polish: T033 ‖ T034 ‖ (T035 після US3) → T036
Артборди всередині задач — строго по одному: записати → опублікувати → наступний.
```

## Implementation Strategy

1. **MVP**: Setup + Foundational + US1 — 16 артбордів ландшафту з головними екранами; уже придатні для старту верстки двопанельного режиму.
2. US2 — портрет і Split View головних екранів (20 артбордів): видно, коли згортати дві панелі в одну.
3. US3 — службові стани (82 артборди), ряд за рядом.
4. Polish — патерн `docs/patterns/duo-layout.md`, `docs/design.md`, повна перевірка, lint і typecheck, статус специфікації.

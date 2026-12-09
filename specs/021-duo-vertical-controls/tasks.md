---

description: "Task list: елементи керування на сторінці «iPhone Duo» за Apple HIG"
---

# Tasks: Елементи керування на сторінці «iPhone Duo» за гайдлайнами Apple

**Input**: Design documents from `specs/021-duo-vertical-controls/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/canvas-duo-controls.md](contracts/canvas-duo-controls.md), [quickstart.md](quickstart.md)

**Tests**: автотестів немає (фіча лише дизайнова). Перевірка — огляд у канвасі за `quickstart.md`, задачі «Перевірити» в кінці кожної історії.

**Organization**: задачі згруповано за історіями специфікації. Інвентар стемів і ряди — у [контракті фічі 020](../020-duo-canvas-designs/contracts/canvas-duo-page.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна робити паралельно (інші файли, без залежностей)
- **[Story]**: історія специфікації (US1–US4)
- `<root>` — робоча тека в scratchpad сесії; `project/…` — шляхи файлів канвасу (артефакт `b9db698d-baac-49f4-9019-27714a977072`)

Кожна публікація — `publish_files`:
- `mode: "patch"`, `shared_live: "public"`, `artifact_title` «Utility Ledger — авторизація та обʼєкти»;
- `base_version` — з останнього результату;
- кілька файлів за виклик (денний ліміт публікацій).

---

## Phase 1: Setup

**Purpose**: робоча копія, базова лінія для порівняння, генератор

- [X] T001 Створити `<root>` у scratchpad. Зберегти базову лінію:
  - `list_files` канвасу (шляхи й sha256) — у `<root>/baseline/files.json`;
  - `project/canvas.json` — у `<root>/baseline/canvas.json`.

  Завантажити через `read_file` у `<root>/project/`: усі 118 `project/Duo*.dc.html`, `project/duo.css`, `project/ui.css` і телефонні артборди-джерела, на які посилаються `dc-import` артбордів Duo.
- [X] T002 Написати генератор `<root>/tools/gen.py` (запуск `python3 -I`) за [data-model.md](data-model.md). Для кожного артборда Duo він:
  - визначає `state`, `navScreen` і `column` (`none` для `DuoL_Auth`, `DuoL_AuthError`, `DuoL_Onboarding`, `DuoS_Auth` і всіх `DuoP_`);
  - бере `tabbar` (вибрана вкладка й колір `.tab.on`) з `.tabbar` телефонного файлу `navScreen`;
  - збирає `buttons` з `.hero-row` правого (ландшафт) або єдиного (Split View) екрана, без «Назад», що веде на екран лівої панелі;
  - переписує файл: прибирає `<nav class="duo-rail">`, додає `.duo-col` / `.duo-tabs`, клас `inset-col`, CSS для приховання кнопок, що перейшли в колонку, і новий `hint-size`;
  - для `DuoP_` зберігає наявний `<style>` правил згину з `<helmet>`.

  Друкує таблицю: стем → колонка / кнопки / таб-бар.

---

## Phase 2: Foundational (блокує всі історії)

**Purpose**: нові стилі й пробна партія для перевірки вигляду

- [X] T003 Оновити `<root>/project/duo.css` за контрактом:
  - видалити `.duo-rail` і зсуви `left:72px` у `.land .pane-left` / `.port .pane-full`;
  - додати `.duo-col` (`.trailing` / `.leading`), `.col-btns` (верх 44 pt, проміжок 8 pt);
  - додати `.duo-tabs`: ширина 56 pt, низ 26 pt, матеріал `.tabbar`, вкладки 56 × 54 pt;
  - додати `.inset-col`: правий відступ 72 pt у ландшафті, лівий у Split View; для героя, аркуша, прокрутки, аркушів і діалогів;
  - `.tabbar`: `display:none` у `land` / `split`, показується в `port`.
- [X] T004 Згенерувати й опублікувати пробну партію:
  - `project/duo.css`;
  - `project/DuoL_Properties.dc.html` (колонка з капсулою, без кнопок);
  - `project/DuoL_PropertyMonth.dc.html` (без таб-бару, «Назад» 08 → 05 над лівою панеллю);
  - `project/DuoP_Properties.dc.html` (нижній таб-бар на 626 pt);
  - `project/DuoS_Properties.dc.html` (колонка ліворуч).

  Переглянути в канвасі: капсула й кнопки мають телефонне скло й кольори, вміст правої панелі не ховається під колонкою, згин вільний. Виправити `duo.css` / `gen.py` до прийнятного вигляду.

**Checkpoint**: вигляд колонки погоджено — історії можна робити в будь-якому порядку.

---

## Phase 3: User Story 1 — Ландшафт: колонка керування справа (Priority: P1) 🎯 MVP

**Goal**: на 52 артбордах `DuoL_` немає лівої бічної панелі. Колонка справа: кнопки правої панелі вгорі, капсула вкладок унизу там, де таб-бар є на телефоні. Вхід, помилка входу й онбординг — на всю ширину без колонки.

**Independent Test**: `quickstart.md`, кроки 1, 2, 5 (лише `DuoL_`), 7.

- [X] T005 [US1] Ряд «Обʼєкти»: згенерувати й опублікувати `project/DuoL_Properties.dc.html`, `DuoL_PropertiesNoSelection`, `DuoL_PropertiesEmpty`, `DuoL_PropertiesLoading`, `DuoL_PropertiesOffline`, `DuoL_Archive`, `DuoL_ArchiveEmpty`, `DuoL_AddProperty`, `DuoL_AddPropertyCity` (аркуш 06a не заходить під колонку), `DuoL_AddressAdded`.
- [X] T006 [US1] Ряд «Обʼєкт і місяць»: `project/DuoL_PropertyMonth.dc.html`, `DuoL_PropertyEmpty`, `DuoL_PropertyMonthEmpty`, `DuoL_PropertyMonthDays`, `DuoL_PropertyMonthPicker`, `DuoL_PropertyMonthSwipe`, `DuoL_PropertyMonthResetConfirm`, `DuoL_PropertyMonthResetDone`. Кнопки 09 (📅 тощо) — у колонці, текстові кнопки навбару — у панелі.
- [X] T007 [US1] Ряди «Показник і сума» й «Розрахунок»: `project/DuoL_MonthAddReading.dc.html`, `DuoL_MonthReadingTyping`, `DuoL_MonthReadingError`, `DuoL_MonthEditReading`, `DuoL_BillAmount`, `DuoL_MonthCalculation`, `DuoL_MonthCalculationEmpty`, `DuoL_MonthCalculationOpen`. «Закрити» / «Назад» екрана 10 — угорі колонки, якщо не веде на 09 ліворуч.
- [X] T008 [US1] Ряд «Послуги обʼєкта»: `project/DuoL_PropertyMeters.dc.html`, `DuoL_PropertyMetersEmpty`, `DuoL_PropertyMetersSwipe`, `DuoL_PropertyAddMeter`, `DuoL_EmojiPicker` (аркуш 13a не заходить під колонку).
- [X] T009 [US1] Ряди «Аналітика» й «Світло»: `project/DuoL_Analytics.dc.html`, `DuoL_AnalyticsEmpty`, `DuoL_AnalyticsLoading`, `DuoL_AnalyticsPickerStart`, `DuoL_AnalyticsAddressSheet`, `DuoL_Outage`, `DuoL_OutageEmpty`, `DuoL_OutageLoading`, `DuoL_OutageTomorrow`, `DuoL_OutageCityMissing`. Колір вибраної вкладки — як на телефонних 14 і 20.
- [X] T010 [US1] Ряд «Профіль»: `project/DuoL_MoreTheme.dc.html`, `DuoL_MoreLanguage`, `DuoL_MoreEditName`, `DuoL_MoreNoSelection`, `DuoL_MoreLoading`, `DuoL_MoreSignOut`, `DuoL_MoreDelete`. Вкладка «Профіль» вибрана; діалоги 16c / 16b — над лівою панеллю.
- [X] T011 [US1] Одноколонкові:
  - `project/DuoL_Auth.dc.html`, `DuoL_AuthError`, `DuoL_Onboarding` — без колонки, лише прибрати залишки бічної панелі, якщо є;
  - `DuoL_Privacy` — колонка з «Назад» угорі, без капсули.
- [X] T012 [US1] Перевірити US1 за `quickstart.md`:
  - крок 1 (немає `duo-rail` у `DuoL_`);
  - крок 2;
  - крок 5 для всіх 52 `DuoL_` з `showFold`: колонка, кнопки, аркуші й діалоги поза зоною 429–461;
  - крок 7 на 10 артбордах;
  - кнопки колонки й капсула не перетинаються;
  - аркуші й діалоги над лівою панеллю (`DuoL_AnalyticsPickerStart`, `DuoL_AnalyticsAddressSheet`, `DuoL_MoreSignOut`, `DuoL_MoreDelete`) не виходять за 445 pt.

  Виправити знайдене.

**Checkpoint**: ландшафт за HIG — головний результат фічі.

---

## Phase 4: User Story 2 — Портрет: горизонтальні смуги, як на телефоні (Priority: P2)

**Goal**: на 56 артбордах `DuoP_` немає бічної панелі, екран займає 626 pt, нижній таб-бар — телефонний і лише там, де він є на телефоні. Згин вільний.

**Independent Test**: `quickstart.md`, кроки 1, 3, 5 (лише `DuoP_`).

- [X] T013 [US2] Згенерувати всі 56 `project/DuoP_<Стем>.dc.html` без бічної панелі, з `hint-size` 626 pt і поточними правилами згину. Опублікувати партіями.
- [X] T014 [US2] Переміряти згин на всіх 56 портретних артбордах, ряд за рядом (Обʼєкти, Обʼєкт, Місяць, Показник і сума, Розрахунок, Послуги обʼєкта, Аналітика, Світло, Профіль, Одноколонкові). Для кожного блоку, що тепер перетинає y 429–461:
  - змінити правило в `<helmet><style>` артборда (прийоми — research фічі 020, R2);
  - перевірити, що нижній таб-бар не перекриває вміст, який раніше був видимий.

  Опублікувати змінені файли партіями.
- [X] T015 [US2] Перевірити US2 за `quickstart.md`, кроки 1, 3, 5 для всіх 56 `DuoP_`, і крок 7 на 10 артбордах. Виправити знайдене.

**Checkpoint**: ландшафт і портрет відповідають HIG.

---

## Phase 5: User Story 3 — Split View: колонка на зовнішньому краї (Priority: P2)

**Goal**: на 10 артбордах `DuoS_` колонка ліворуч (кнопки вгорі, капсула внизу, де таб-бар є на телефоні), нижнього таб-бару немає.

**Independent Test**: `quickstart.md`, крок 4.

- [X] T016 [P] [US3] Згенерувати й опублікувати:
  - `project/DuoS_Properties.dc.html`, `DuoS_Property`, `DuoS_PropertyMonth`, `DuoS_MonthAddReading`, `DuoS_MonthCalculation`, `DuoS_PropertyMeters`, `DuoS_Analytics`, `DuoS_Outage`, `DuoS_More` — з колонкою ліворуч, вміст з лівим відступом 72 pt (до 445);
  - `DuoS_Auth` — без колонки.
- [X] T017 [US3] Перевірити US3 за `quickstart.md`, крок 4, і крок 5 для 10 `DuoS_`; кнопки колонки й капсула не перетинаються. Виправити знайдене.

---

## Phase 6: User Story 4 — Правила й документація узгоджені (Priority: P3)

**Goal**: стікер правил і документи описують колонку за HIG однаково; рішення фічі 020 позначено як замінене.

**Independent Test**: `quickstart.md`, крок 8.

- [X] T018 [US4] Перечитати live `project/canvas.json`. У нотатці `duoRules` замінити рядок «Вкладки — бічна панель 72 pt ліворуч…» на:
  - ландшафт — колонка справа (угорі «Назад» і дії правої панелі, унизу капсула вкладок; кнопки лівої панелі й текстові кнопки на місці);
  - портрет — телефонні смуги;
  - Split View — колонка на зовнішньому лівому краї;
  - таб-бар лише там, де він є на телефоні;
  - джерело — Apple HIG «Designing for iPhone Duo».

  Рядок про Split View «телефонне компонування» уточнити відповідно. Інші ключі не змінювати. Опублікувати `project/canvas.json`.
- [X] T019 [P] [US4] Переписати розділ «Навігація» (і згадки бічних вкладок у «Стани пристрою», «Ландшафт», «Split View») у `docs/patterns/duo-layout.md`:
  - колонка 72 pt, капсула 56 pt, кнопки 44 pt;
  - які кнопки переходять у колонку;
  - видимість таб-бару;
  - правило браку місця за HIG (навігаційні екрани: зайві кнопки в меню переповнення; задачні: таб-бар згортається);
  - екрани без колонки;
  - посилання на HIG.

  Текст має збігатися зі стікером з T018. Оновити опис рядка в `docs/patterns/README.md`.
- [X] T020 [P] [US4] Оновити абзац «iPhone Duo» в `docs/design.md`: колонка керування замість бічних вкладок, посилання на HIG.
- [X] T021 [P] [US4] Позначити як замінені фічею 021:
  - FR-005 у `specs/020-duo-canvas-designs/spec.md`;
  - R4 у `specs/020-duo-canvas-designs/research.md`;
  - рядок `.duo-rail` у `specs/020-duo-canvas-designs/contracts/canvas-duo-page.md`.

  Короткою приміткою з посиланням на `specs/021-duo-vertical-controls/`.

---

## Phase 7: Polish & Cross-Cutting

- [X] T022 Пройти весь `specs/021-duo-vertical-controls/quickstart.md`, зокрема крок 6: порівняти `canvas.json` і `list_files` з `<root>/baseline/`. Змінилися лише `duoRules`, `project/duo.css` і `project/Duo*.dc.html`. sha256 телефонних артбордів і `project/ui.css` ті самі. Також крок 9 (прототип).
- [X] T023 Фіналізація:
  - запустити `npx expo lint` і `npx tsc --noEmit`;
  - поставити в `specs/021-duo-vertical-controls/spec.md` **Status**: Implemented з коротким підсумком;
  - закомітити;
  - видалити `<root>` і завантажені `read_file` копії зі scratchpad.

---

## Dependencies & Execution Order

- **Setup (T001–T002)** → **Foundational (T003–T004)** → історії.
- **US1 (P1)** — першою: на ній видно головну зміну.
- **US2** і **US3** залежать лише від Foundational. Їх можна робити після US1 або паралельно: у них різні файли.
- **US4** залежить лише від рішень у плані. T019–T021 — різні файли, [P]. T018 краще робити після US1, щоб текст стікера описував уже перевірений вигляд.
- **Polish** — після всіх історій.

Усередині історії: генерація → публікація → перевірка. Публікації строго послідовні (`base_version`).

### Parallel Opportunities

- T019, T020, T021 — паралельно між собою й з будь-якою історією.
- T016 (Split View) — паралельно з US2, якщо публікації не перетинаються в часі.
- Генерацію рядів T005–T011 можна виконати однією командою `gen.py`. Публікації партіями йдуть послідовно.

## Implementation Strategy

### MVP

1. Setup + Foundational (пробна партія, погоджений вигляд).
2. US1 — 52 артборди ландшафту.
3. **Стоп і перевірка**: ландшафт за HIG можна показувати.

### Далі

4. US2 (портрет, найбільше ручного переміру згину) і US3 (Split View).
5. US4 — стікер і документи.
6. Polish — повна перевірка, lint / tsc, статус, коміт, прибирання.

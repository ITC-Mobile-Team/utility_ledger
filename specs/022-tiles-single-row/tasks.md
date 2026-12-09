---

description: "Task list: один ряд кнопок під заголовком на канвасі"
---

# Tasks: Один ряд кнопок під заголовком на канвасі

**Input**: Design documents from `specs/022-tiles-single-row/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/canvas-tiles-row.md](contracts/canvas-tiles-row.md), [quickstart.md](quickstart.md)

**Tests**: автотестів немає (фіча лише дизайнова). Перевірка — огляд у канвасі за `quickstart.md` і перевірки з контракту, задачі «Перевірити» в кінці кожної історії.

**Organization**: задачі згруповано за історіями специфікації. US1 і US2 правлять той самий файл, тому йдуть одна за одною.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна робити паралельно (інші файли, без залежностей)
- **[Story]**: історія специфікації (US1, US2)
- `<root>` — робоча тека в scratchpad сесії; `project/…` — шляхи файлів канвасу (артефакт `b9db698d-baac-49f4-9019-27714a977072`)

Кожна публікація — `publish_files`:
- `mode: "patch"`, `shared_live: "public"`, `artifact_title` «Utility Ledger — авторизація та обʼєкти»;
- `base_version` — з останнього результату.

Огляд у канвасі: відкрити сторінку, клацнути артборд, `shift+2`.

---

## Phase 1: Setup

**Purpose**: робоча копія й базова лінія для порівняння

- [X] T001 Створити `<root>` у scratchpad. Зберегти `list_files` канвасу (шляхи й sha256) у `<root>/baseline/files.json`. Завантажити через `read_file` у `<root>/project/` з live-версії: `project/Property.dc.html`, `project/duo.css`, `project/DuoP_Property.dc.html`, `project/DuoP_PropertyArchived.dc.html`, а також `project/ui.css` для довідки.
- [X] T002 [P] Звірити перелік артбордів з рядом кнопок: пошук `dc-import name="Property"` у всіх `project/Duo*.dc.html` і телефонних файлах. Оновити таблицю в [data-model.md](data-model.md) фактичним списком (очікувано 2 телефонні й 15 Duo; 08b — без ряду через `startCollapsed`).

---

## Phase 2: Foundational

Блокуючих спільних задач немає: усі зміни в межах історій.

---

## Phase 3: User Story 1 — Один ряд кнопок, що гортається (Priority: P1) 🎯 MVP

**Goal**: на 08 і всіх артбордах з ним кнопки стоять в один ряд, кожна на половину видимої ширини, ряд гортається вбік, зона згину в Duo чиста.

**Independent Test**: [quickstart.md](quickstart.md), розділи 1 (пункти 1, 4, 5) і 2.

### Implementation for User Story 1

- [X] T003 [US1] У `<root>/project/Property.dc.html` переписати обидва блоки `.tiles` за [контрактом](contracts/canvas-tiles-row.md):
  - клас `tiles tiles-row`;
  - inline-стиль `flex-wrap: nowrap; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; padding: 4px 20px 24px; margin-bottom: -24px`;
  - кожна плитка `flex: 0 0 calc(50% + 20px)` замість `flex: 1 1 40%`; решту inline-стилів кнопок (`border: 0; font-family: inherit; …`) зберегти;
  - у `<helmet>` додати `<style>.tiles-row::-webkit-scrollbar{display:none}</style>`.
- [X] T004 [P] [US1] У `<root>/project/duo.css` додати в кінець правила з [research R7](research.md):
  - `.land .pane-left .tiles-row,.split .pane-left .tiles-row{clip-path:inset(-24px 16px -24px -24px)}`;
  - `.land .pane-right .tiles-row{clip-path:inset(-24px -24px -24px 16px)}`.
  Правила фічі 021 для `.tiles` у панелях з колонкою не чіпати.
- [X] T005 [US1] Опублікувати `project/Property.dc.html` і `project/duo.css` одним викликом.
- [X] T006 [US1] Перевірити телефон: 08 (один ряд, перша кнопка повністю, друга частково, прокрутка до останньої з відступом 20 pt, під час горизонтальної прокрутки екран не зсувається по вертикалі, тінь не обрізана, смуги прокрутки немає), 08b (край ряду видно під згорнутим заголовком; логіку 08b фіча не змінює, лишено як є за рішенням 2026-12-09), 08 у темній темі.
- [X] T007 [US1] Перевірити Duo ландшафт і Split View:
  - 08 + 09 і решта пар з 08 у лівій панелі: кнопка 222,5 pt, видимий ряд обривається до 429;
  - 05 + 08 і 05c + 08a: ряд у правій панелі від 465 до колонки керування, колонка кнопок не перекриває; після прокрутки ряду плитки не заходять лівіше 461;
  - Split View 08: ряд між колонкою й 429.
  За потреби виправити `<root>/project/duo.css` і перепублікувати.
- [X] T008 [US1] Перевірити портрет `DuoP_Property` і `DuoP_PropertyArchived` після зсуву вмісту на 88 pt: знайти картки чи текст на смузі згину (429–461).
- [X] T009 [US1] Переписати правила згину в `<helmet>` `<root>/project/DuoP_Property.dc.html` і `<root>/project/DuoP_PropertyArchived.dc.html` (замість `.section + a.card + a.card{margin-top:40px}` — відступ для картки, яка тепер потрапляє на згин). Опублікувати обидва файли й переглянути знову: смуга згину чиста.

**Checkpoint**: US1 готова: один ряд, що гортається, на всіх 17 артбордах, зона згину чиста.

---

## Phase 4: User Story 2 — Кнопки як у застосунку (Priority: P2)

**Goal**: набір, порядок, підписи й дії кнопок на 08 і 08a збігаються з `getNavigationButtons` у `src/app/(tabs)/(objects)/[objectId]/index.tsx`.

**Independent Test**: [quickstart.md](quickstart.md), розділ 1, пункти 1–3.

### Implementation for User Story 2

- [X] T010 [US2] У `<root>/project/Property.dc.html`, блок активного стану (`isActive`), виставити кнопки в порядку [research R3](research.md):
  - нова перша кнопка `<button type="button" class="tile">` «Додати місяць», 📅 на `--green-soft`, без дії;
  - «Додати послугу», «Послуги», «Редагувати» — як були;
  - нова кнопка «Архівувати», 🗄️ на `--surface-2`, `onClick="{{askArchive}}"`;
  - «Видалити» — як була.
- [X] T011 [US2] У тому ж файлі, блок архівованого стану (`isArchived`): лишити «Повернути з архіву» (`restore`) і «Видалити» (`askDelete`), прибрати «Архівувати».
- [X] T012 [US2] Опублікувати `project/Property.dc.html`. Перевірити на 08 і 08a:
  - підписи й порядок відповідають таблиці в [spec.md](spec.md);
  - «Архівувати» відкриває «Архівувати адресу?», «Видалити» — «Видалити обʼєкт?»;
  - «Послуги», «Додати послугу», «Редагувати» ведуть туди ж, куди й раніше;
  - «Повернути з архіву» на 08a показує активний стан із шістьма кнопками.
- [X] T013 [US2] Переглянути 08a у портреті (`DuoP_PropertyArchived`) і `DuoL_Archive`: один ряд із двох кнопок «Повернути з архіву» · «Видалити», ряд у правій панелі не заходить у зону згину й під колонку.

**Checkpoint**: US1 і US2 готові: канвас збігається із застосунком за компонуванням і складом.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T014 [P] У [docs/patterns/duo-layout.md](../../docs/patterns/duo-layout.md), розділ «Згин», додати правило: ряд кнопок навбару обрізається за 16 pt до згину в обох панелях ландшафту й у Split View ([R7](research.md)). У [docs/patterns/README.md](../../docs/patterns/README.md) дописати це в рядок `duo-layout.md` (конституція IV). [docs/patterns/navigation-bar-buttons.md](../../docs/patterns/navigation-bar-buttons.md) не змінюється, бо вже описує один ряд.
- [X] T015 Перевірки з контракту:
  - у live-файлах `*.dc.html` немає блоків `.tiles` з `flex-wrap: wrap`;
  - `list_files` порівняно з `<root>/baseline/files.json`: змінено лише `Property.dc.html`, `duo.css`, `DuoP_Property.dc.html`, `DuoP_PropertyArchived.dc.html`;
  - 05, 09, 12 виглядають як до зміни ([quickstart.md](quickstart.md), розділ 3).
- [X] T016 Запустити `npx expo lint` і `npx tsc --noEmit`. Поставити статус специфікації `Implemented`, позначити задачі `[X]`, закомітити `specs/022-tiles-single-row/`, `docs/patterns/duo-layout.md` і `docs/patterns/README.md`. Видалити `<root>` і копії `read_file`.

---

## Dependencies & Execution Order

- **Setup (T001–T002)** — першим; T002 можна паралельно з T001 після завантаження.
- **US1 (T003–T009)** — після Setup. T004 паралельно з T003 (інший файл). T005 після обох. T008–T009 після T005.
- **US2 (T010–T013)** — після T005: той самий файл `Property.dc.html`, тож не паралельно з T003.
- **Polish (T014–T016)** — T014 у будь-який момент після T009; T015–T016 останніми.

## Parallel Example: User Story 1

```text
T003 Property.dc.html — ряд кнопок
T004 duo.css — clip-path біля згину
```

## Implementation Strategy

- **MVP**: Setup + US1. Вже після цього на канвасі немає двох рядів кнопок.
- **Далі**: US2 — склад кнопок як у застосунку, одна публікація того самого файлу.
- **Наприкінці**: документ, перевірка контракту, lint і typecheck, коміт.

# Implementation Plan: Один ряд кнопок під заголовком на канвасі

**Branch**: `feature/duo` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/022-tiles-single-row/spec.md`

## Summary

На екрані **08 · Місяці обʼєкта** великі кнопки під заголовком стоять у два ряди. В інших місцях канвасу й у застосунку вони стоять в один ряд, що гортається. Фіча переводить екран на один ряд. Кожна кнопка займає половину видимої ширини, а склад і порядок кнопок беруться з коду:

- активний обʼєкт: Додати місяць, Додати послугу, Послуги, Редагувати, Архівувати, Видалити;
- архівований: Повернути з архіву, Видалити.

Змінюється один телефонний файл `Property.dc.html`, і всі 17 артбордів з ним (2 телефонні, 15 Duo) отримують нове компонування через `dc-import`. У `duo.css` додаються правила, щоб ряд не заходив у зону згину ні в спокої, ні під час прокрутки. На двох портретних артбордах Duo перемірюються правила згину. Рішення — [research.md](research.md).

## Technical Context

**Language/Version**: розмітка Design Component (`.dc.html`) типу Design (canvas); код застосунку (TypeScript, Expo SDK 58) не змінюється

**Primary Dependencies**: канвас-артефакт `b9db698d-baac-49f4-9019-27714a977072` (публічний, live `1796807311-8355`), `project/ui.css` (лише читання), `project/duo.css`; інструменти `claude-artifacts` (`list_files`, `read_file`, `publish_files`)

**Storage**: файли канвасу під `project/`; робочі копії — у scratchpad сесії, у репозиторій не комітяться

**Testing**: огляд у канвасі за [quickstart.md](quickstart.md); перевірки з [контракту](contracts/canvas-tiles-row.md); `npx expo lint`, `npx tsc --noEmit`

**Target Platform**: макети для iPhone і iPhone Duo; канвас — у браузері

**Project Type**: дизайн для mobile-app (Expo); фіча лише дизайнова

**Performance Goals**: N/A

**Constraints**:
- зона ±16 pt від згину чиста на всіх 15 артбордах Duo;
- ширина кнопки — половина видимої ширини екрана чи панелі ([R2](research.md));
- кожна публікація з `shared_live: "public"`, `artifact_title` і `base_version` останнього результату; перед зміною файли перечитуються з live-версії.

**Scale/Scope**: 4 файли канвасу (1 телефонний, `duo.css`, 2 портретні Duo); 17 артбордів, на яких видно зміну; 1 документ у репозиторії

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Статус | Як виконано |
| --- | --- | --- |
| I. Expo за документацією версії | ✅ N/A | Код, залежності й Expo API не змінюються |
| II. Expo Router і `src/` | ✅ N/A | Маршрути й `src/` не змінюються |
| III. CNG | ✅ N/A | `app.json`, `ios/`, `android/` не змінюються |
| IV. Дизайн і патерни | ✅ | Канвас наближається до коду й до патерну `navigation-bar-buttons.md` (один ряд, 50 % ширини, горизонтальна прокрутка). Патерн уже описує це правило й не змінюється. У `duo-layout.md` додається правило обрізання ряду біля згину ([R7](research.md)), у тій самій зміні |
| V. Дві мови | ✅ | Нові підписи на канвасі — українські тексти, що вже є в `src/i18n/uk/objects.ts`; переклади в застосунку не зачіпаються |
| VI. Lint і typecheck | ✅ | Остання задача `tasks.md` |

Повторна перевірка після Phase 1: порушень немає.

## Project Structure

### Documentation (this feature)

```text
specs/022-tiles-single-row/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/canvas-tiles-row.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Канвас і репозиторій

```text
canvas (артефакт, docs/design.md)
└── project/
    ├── Property.dc.html             # два блоки .tiles → один ряд, що гортається; склад кнопок як у коді
    ├── duo.css                      # + clip-path ряду біля згину (обидві панелі ландшафту, Split View)
    ├── DuoP_Property.dc.html        # перераховані правила згину
    └── DuoP_PropertyArchived.dc.html
docs/patterns/duo-layout.md           # рядок про ряд кнопок біля згину
```

**Structure Decision**: правки вносяться вручну в копії live-файлів у scratchpad (генератор не потрібен, файлів чотири).

Порядок роботи:
1. `Property.dc.html` — ряд і склад кнопок (US1 + US2). Публікація й огляд 08, 08a, 08b на телефоні.
2. `duo.css` — обрізання біля згину. Огляд ландшафту (ліва й права панель) і Split View.
3. Портрет: огляд `DuoP_Property` і `DuoP_PropertyArchived` після зсуву на 88 pt, нові правила згину, публікація.
4. `duo-layout.md`, перевірка за quickstart і контрактом, lint і typecheck.

Специфікацію уточнено за [R6](research.md): ряд із двох кнопок теж трохи гортається, як у застосунку.

Поза межами фічі (кандидат на окрему задачу): на 05 Обʼєкти й 09 Послуги місяця дві плитки розтягнуто на всю ширину, а в застосунку кожна займає 50 % ширини.

## Complexity Tracking

Порушень конституції немає.

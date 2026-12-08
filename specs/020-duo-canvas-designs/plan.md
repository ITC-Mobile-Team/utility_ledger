# Implementation Plan: Дизайни для iPhone Duo в канвасі

**Branch**: `feature/duo` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/020-duo-canvas-designs/spec.md`

## Summary

Нова сторінка «iPhone Duo» в канвасі Claude Design (`docs/design.md`) з макетами застосунку для трьох розгорнутих станів пристрою: ландшафт (дві панелі обабіч вертикального згину, бічні вкладки), портрет (одна панель, на горизонтальному згині — проміжок, бічні вкладки) і Split View (застосунок на половині екрана з телефонним компонуванням). Еталон — принцип «Built for Duo», як у Telegram на worksonduo.com. Розміри @3x з офіційних пікселів Apple: 890 × 626 / 626 × 890 pt, згин на 445 ([research.md](research.md)). Усього 118 інтерактивних артбордів (Split View — лише 10 головних екранів) за інвентарем [contracts/canvas-duo-page.md](contracts/canvas-duo-page.md) + стилі `project/duo.css`; наявні сторінки й `ui.css` не змінюються.

## Technical Context

**Language/Version**: розмітка Design Component (`.dc.html`) типу Design (canvas), контракт типу 0.2.47; код застосунку (TypeScript, Expo SDK 58) не змінюється

**Primary Dependencies**: канвас-артефакт `b9db698d-baac-49f4-9019-27714a977072` (публічний), наявні `project/ui.css` і шрифти Onest / JetBrains Mono; інструменти `claude-artifacts` (`read_file`, `list_files`, `publish_files`, `edit_version`)

**Storage**: файли канвасу під `project/`; робоча копія — у scratchpad сесії, у репозиторій не комітиться

**Testing**: огляд у канвасі за [quickstart.md](quickstart.md) (кількість, згин, незмінність інших сторінок, прототип); `npx expo lint`, `npx tsc --noEmit` — фінальна задача за конституцією

**Target Platform**: макети для iPhone Duo (iOS 27.1 SDK, повноекранний режим); канвас — у браузері

**Project Type**: дизайн для mobile-app (Expo); фіча лише дизайнова

**Performance Goals**: N/A (статичні макети); артборд — до ~15 КБ розмітки

**Constraints**: один артборд записано — один надіслано (правило типу); кожна публікація з `shared_live: "public"`; `canvas.json` перечитувати перед кожною зміною розкладки; ±16 pt від згину без елементів

**Scale/Scope**: 52 + 56 + 10 = 118 артбордів, 1 новий CSS-файл, 5 нотаток, 1 нова сторінка канвасу; рядок у `docs/design.md`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Статус | Як виконано |
| --- | --- | --- |
| I. Expo за документацією версії | ✅ N/A | Код, залежності й Expo API не змінюються |
| II. Expo Router і `src/` | ✅ N/A | Маршрути й структура `src/` не змінюються |
| III. CNG | ✅ N/A | `app.json`, `ios/`, `android/` не змінюються; development build не потрібна |
| IV. Дизайн і патерни | ✅ | Фіча й створює джерело правди для майбутньої верстки під Duo: кожен артборд посилається на телефонний за номером. Патерни, що застосовуються до вигляду: `tab-bar.md` (вкладки, іконки, підписи — у бічній панелі ті самі), `navigation-bar-*.md`, `buttons.md`, `swipe-actions.md`, `pickers.md`, `empty-state-pulse.md`, `icons.md`. Новий патерн `docs/patterns/duo-layout.md` (стани пристрою й розміри, дві панелі та їхні пари, портрет однією панеллю, бічні вкладки 72 pt, зона ±16 pt від згину, Split View, одноколонкові екрани, діалоги й аркуші) і рядок в індексі `README.md` (FR-014); розділ про реалізацію в коді додасть фіча верстки під Duo. `docs/design.md` доповнюється рядком про сторінку «iPhone Duo» |
| V. Дві мови | ✅ | Канвас — лише українські макети (англійська не має власних екранів); тексти беруться з телефонних артбордів; нових текстів інтерфейсу в застосунку немає |
| VI. Lint і typecheck | ✅ | Остання задача `tasks.md` |

Повторна перевірка після Phase 1: порушень немає, Complexity Tracking не потрібен.

## Project Structure

### Documentation (this feature)

```text
specs/020-duo-canvas-designs/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/canvas-duo-page.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Канвас і репозиторій

```text
canvas (артефакт, docs/design.md)
└── project/
    ├── canvas.json                      # + сторінка duo, 118 записів boards, 5 нотаток, order
    ├── duo.css                          # нове: .duo, .duo-rail, .pane*, .fold*, .split-other
    ├── DuoL_<Стем>.dc.html  × 52        # ландшафт 890 × 626
    ├── DuoP_<Стем>.dc.html  × 56        # портрет 626 × 890
    └── DuoS_<Стем>.dc.html  × 10        # Split View 890 × 626
docs/design.md                           # + абзац про сторінку «iPhone Duo»
docs/patterns/duo-layout.md, README.md    # новий патерн компонування Duo + рядок в індексі
```

**Structure Decision**: усе нове — в окремій сторінці канвасу з власним стилем `duo.css`; телефонні артборди лише читаються як джерело текстів і компонентів. Робоча копія файлів — у scratchpad, публікація — по одному артборду. Порядок: `duo.css` + `canvas.json` + перший артборд → ландшафт (P1) → портрет і Split View (P2) → перевірка за quickstart.

## Complexity Tracking

Порушень конституції немає.

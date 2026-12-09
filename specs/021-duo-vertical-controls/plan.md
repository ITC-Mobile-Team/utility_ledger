# Implementation Plan: Елементи керування на сторінці «iPhone Duo» за гайдлайнами Apple

**Branch**: `feature/duo` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/021-duo-vertical-controls/spec.md`

## Summary

На сторінці «iPhone Duo» канвасу ліва бічна панель вкладок фічі 020 замінюється на розташування з Apple HIG «Designing for iPhone Duo»:

- **ландшафт** — колонка керування 72 pt біля правого краю, з плаваючим склом: угорі кнопки-іконки правої панелі, унизу вертикальна капсула вкладок;
- **портрет** — телефонні горизонтальні смуги на всю ширину 626 pt;
- **Split View** — та сама колонка на лівому, зовнішньому краї нашої половини.

Таб-бар видно там і лише там, де він є на телефонному артборді екрана, що визначає навігацію. Матеріал і вкладки — з `.tabbar`, `.back` і `.glass-btn` у `ui.css`.

Зачеплено всі 118 артбордів і `project/duo.css`, а в `canvas.json` — лише текст стікера `duoRules`. Телефонні артборди й `ui.css` не змінюються. Документацію оновлено: `docs/patterns/duo-layout.md`, `docs/design.md`, а рішення фічі 020 позначено як замінене. Рішення — [research.md](research.md).

## Technical Context

**Language/Version**: розмітка Design Component (`.dc.html`) типу Design (canvas); код застосунку (TypeScript, Expo SDK 58) не змінюється

**Primary Dependencies**: канвас-артефакт `b9db698d-baac-49f4-9019-27714a977072` (публічний, live `1796804365-1f39`), `project/ui.css` (лише читання), `project/duo.css`; інструменти `claude-artifacts` (`list_files`, `read_file`, `publish_files`)

**Storage**: файли канвасу під `project/`; робоча копія й генератор — у scratchpad сесії, у репозиторій не комітяться

**Testing**: огляд у канвасі за [quickstart.md](quickstart.md) (бічна панель, колонка в кожному стані, таб-бар як на телефоні, згин на 118 артбордах, незмінність решти); `npx expo lint`, `npx tsc --noEmit`

**Target Platform**: макети для iPhone Duo (iOS 27.1 SDK); канвас — у браузері

**Project Type**: дизайн для mobile-app (Expo); фіча лише дизайнова

**Performance Goals**: N/A

**Constraints**:
- колонка й панелі не заходять у зону ±16 pt від згину;
- кожна публікація з `shared_live: "public"` і з `base_version` останнього результату;
- обмежений денний ліміт публікацій, тому файли надсилаються партіями;
- `canvas.json` перечитувати перед зміною (live-версія змінювалася після фічі 020).

**Scale/Scope**: 118 артбордів (52 ландшафт, 56 портрет, 10 Split View) — розмітка колонки й правила згину; 1 CSS-файл; 1 нотатка; 3 документи в репозиторії

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Статус | Як виконано |
| --- | --- | --- |
| I. Expo за документацією версії | ✅ N/A | Код, залежності й Expo API не змінюються |
| II. Expo Router і `src/` | ✅ N/A | Маршрути й `src/` не змінюються |
| III. CNG | ✅ N/A | `app.json`, `ios/`, `android/` не змінюються; development build не потрібна |
| IV. Дизайн і патерни | ✅ | Макети Duo — джерело правди для майбутньої верстки. Вигляд беремо з наявних патернів: `tab-bar.md` (вкладки, кольори, видимість лише на кореневих екранах), `navigation-bar-icon-buttons.md` (коло 44 pt, варіанти скла), `navigation-bar-buttons.md` (текстові кнопки лишаються горизонтально). Патерн `docs/patterns/duo-layout.md` переписується (розділ «Навігація»: колонка справа / смуги в портреті / колонка ліворуч у Split View, ширина 72 pt, видимість таб-бару) у тій самій зміні, разом з рядком індексу в `README.md` |
| V. Дві мови | ✅ | Нових текстів інтерфейсу немає: підписи вкладок і `aria-label` кнопок беруться з телефонних артбордів |
| VI. Lint і typecheck | ✅ | Остання задача `tasks.md` |

Повторна перевірка після Phase 1: порушень немає.

## Project Structure

### Documentation (this feature)

```text
specs/021-duo-vertical-controls/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/canvas-duo-controls.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Канвас і репозиторій

```text
canvas (артефакт, docs/design.md)
└── project/
    ├── duo.css                          # − .duo-rail; + .duo-col, .duo-tabs, .inset-col, правила .tabbar за станом
    ├── canvas.json                      # лише текст нотатки duoRules
    ├── DuoL_<Стем>.dc.html  × 52        # колонка справа (окрім Auth, AuthError, Onboarding)
    ├── DuoP_<Стем>.dc.html  × 56        # без бічної панелі, телефонний таб-бар, переміряні правила згину
    └── DuoS_<Стем>.dc.html  × 10        # колонка ліворуч
docs/patterns/duo-layout.md, README.md    # розділ «Навігація» за HIG
docs/design.md                           # абзац про сторінку Duo: колонка замість бічних вкладок
specs/020-duo-canvas-designs/spec.md, research.md   # FR-005 і R4 позначено як замінені фічею 021
```

**Structure Decision**: генератор у scratchpad читає з live-канвасу артборди Duo й телефонні екрани-джерела. Для кожного артборда він визначає `navScreen`, кнопки колонки й видимість таб-бару ([data-model.md](data-model.md)), пише файл і зберігає правила згину для портрета.

Порядок роботи:
1. Пробна партія: `duo.css` і по одному артборду кожного виду (`DuoL_Properties`, `DuoL_PropertyMonth`, `DuoP_Properties`, `DuoS_Properties`). Огляд у канвасі.
2. Решта ландшафту (P1).
3. Портрет з переміром згину й Split View (P2).
4. `duoRules` і документи (P3).
5. Перевірка за quickstart.

## Complexity Tracking

Порушень конституції немає.

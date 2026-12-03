# Implementation Plan: Локалізація застосунку (EN, UA) і вибір мови

**Branch**: `main` (тека фічі `018-app-localization`) | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/018-app-localization/spec.md`

## Summary

Увесь інтерфейс застосунку стає двомовним (українська — еталон, англійська — переклад). Мова визначається вибором на новому екрані «Профіль → Мова» («Як у системі» / «Українська» / «English»), а «Як у системі» — мовою пристрою (`uk` → українська, інше → англійська). Технічно: власний модуль `src/i18n` з двома типізованими словниками (повнота перевіряється `tsc`), хук `useI18n()` дає тексти й формати поточної мови, щоб React Compiler перераховував їх при зміні мови без перезапуску; вибір зберігається в `KeyValueStorage` поряд з темою й читається до першого кадру. Формати чисел, сум, показників, місяців, тривалостей, адрес і міст отримують мову явно; поля введення суми й показника працюють з дробовою крапкою англійською. Юридичні документи, сповіщення про відключення (з переплануванням при зміні мови) і канвас дизайну (артборди «Мова») — у тому самому обсязі. Деталі рішень — [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript ~6.0 (strict), React 19.3, React Native 0.88, React Compiler увімкнено

**Primary Dependencies**: Expo SDK 58 (`expo` ^58.0.14), Expo Router ~58.0, `expo-localization` ~58.0.5 (вже встановлений), `expo-notifications` ~58.1, Reanimated 4.7; нових залежностей немає

**Storage**: `KeyValueStorage` (`src/storage`) — ключ `languagePreference`; Firestore не змінюється

**Testing**: автотестів немає — `npx tsc --noEmit`, `npx expo lint`, UI-сценарії ui-check (`.claude/skills/ui-check/flows/*.flow`) на iOS Simulator, ручна перевірка на Android-емуляторі

**Target Platform**: iOS і Android (development build)

**Project Type**: mobile-app (Expo, CNG)

**Performance Goals**: перемикання мови ≤ 1 с (SC-003); перший кадр без мигання мовою (FR-009); жодних додаткових очікувань під splash

**Constraints**: React Compiler — тексти й формати лише через `useI18n()`; стабільні ключі анімованих символів суми; ширина 375 pt без обрізання обома мовами; нативна зміна `app.json` (`supportedLocales`) потребує нової development build

**Scale/Scope**: ~850 рядків з українським текстом у ~180 файлах `src/` (`app` ~400, `services` ~175, `views` ~140, `constants` ~115), 30 екранів, 2 мови

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Статус | Як виконано |
| --- | --- | --- |
| I. Expo за документацією версії | ✅ | Звірено з SDK 58: `getLocales()` (iOS — незмінний до перезапуску, Android — перечитувати на `AppState`), плагін `expo-localization` з `supportedLocales`. Нових залежностей немає; i18n-бібліотека не додається (R1 пояснює чому) |
| II. Expo Router і структура `src/` | ✅ | Новий маршрут лише `src/app/(tabs)/profile/language.tsx`; модуль перекладів — `src/i18n/`, решта — `src/services`, `src/views`, `src/providers` |
| III. Нативне через CNG | ✅ | `app.json` → `expo-localization` `supportedLocales: ["en","uk"]`; **потрібна нова development build** (і новий бінарник для магазинів). Решта змін — JS, доставляються OTA |
| IV. Дизайн і патерни | ✅ | Артборди: «16 · Профіль» (`More.dc.html`), «16d · Тема» / «16e · Тема — темна» як зразок, нові «16h · Мова» / «16i · Мова — темна»; патерни: `preferences.md`, `pickers.md`, `amount-input.md`, `meter-reading.md`, `web-documents.md`, `test-ids.md`, `buttons.md`, новий `localization.md` |
| V. Українська мова | ⚠️ порушення, обґрунтовано | Специфікація вимагає англійського інтерфейсу. Принцип оновлюється через `/speckit-constitution` (1.0.0 → 1.1.0) **до реалізації**: українська — еталон дизайну й специфікацій, англійська — переклад; артефакти Spec Kit — українською. Див. Complexity Tracking |
| VI. Lint і typecheck | ✅ | Остання задача `tasks.md` — `npx expo lint` і `npx tsc --noEmit`; `tsc` додатково ловить неповний англійський словник |

**Post-design re-check (після Phase 1)**: стан той самий — I–IV, VI виконуються; V лишається обґрунтованим порушенням, яке знімається оновленням конституції першою задачею.

## Дизайн

- Канвас: https://claude.ai/artifact/Px8EEBtJf8LRD97UwbGUjj (див. `docs/design.md`).
- `More.dc.html` «16 · Профіль» — розділ «Застосунок»: додати рядок «🌐 Мова · Як у системі ›» під «Тема»; так само в `MoreGoogle`, `MoreDelete`, `MoreSignOut`, `MoreStartTab`, `MoreOutageSetup`, `MoreLoading` (де видно розділ).
- Нові `Language.dc.html` «16h · Мова» і `LanguageDark.dc.html` «16i · Мова — темна»: навбар як у «16d · Тема» (заголовок «Мова», підзаголовок «Мова інтерфейсу», `barType='purple'`), три radio-картки «Як у системі» (з підписом поточної мови системи), «Українська», «English», позначка на вибраному; `canvas.json` — `boards` (x 5784 / 6266, y 4668, 402×872) і `order` після `ThemeDark.dc.html`.
- Еталон тексту для дизайну — українська; англійські екрани в канвас не дублюються.

## Project Structure

### Documentation (this feature)

```text
specs/018-app-localization/
├── spec.md
├── plan.md              # цей файл
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   └── i18n.md          # Phase 1 — useI18n, налаштування мови, екран «Мова», сповіщення, документи
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
app.json                                   # expo-localization: supportedLocales ["en","uk"]

src/i18n/                                  # НОВЕ
├── index.ts                               # useI18n(), createI18n(language), типи AppLanguage, Translations
├── uk.ts                                  # еталонний словник
├── en.ts                                  # англійський словник (: Translations)
├── plural.ts                              # правила множини uk / en
├── format.ts                              # money, number, reading, monthTitle, duration, tariff, address, city — з language
└── device-language.ts                     # getDeviceLanguage() — лінивий expo-localization (з use-legal-language.ts)

src/services/preferences/
├── language.ts                            # НОВЕ: LanguagePreference, LANGUAGE_KEY, LANGUAGE_PREFERENCES, parseLanguagePreference, resolveLanguage
├── theme.ts                               # getThemeLabel → підписи з t
├── start-tab.ts                           # підписи з t
└── index.ts

src/providers/
├── preferences-provider.tsx               # + languagePreference, language, setLanguagePreference, AppState у режимі system
└── outage-provider.tsx                    # пересинхронізація сповіщень при зміні language

src/services/ledger/format.ts              # формати → language-параметр або переїзд у src/i18n/format.ts; parseMoney приймає , і .
src/services/ledger/meter-format.ts        # formatReading / sanitizeReadingInput / formatReadingInput з роздільниками мови
src/services/ledger/billing.ts             # тексти розрахунку з t
src/services/outages/{notifications,schedule,…}.ts  # тексти й тривалість з language
src/services/analytics/*                   # підписи з language
src/constants/cities.ts                    # + nameEn, regionEn
src/constants/{billing-mode,service-icons,month-emoji,…}.ts  # підписи → ключі словника
src/views/amount/amount-input.tsx          # toAmountSymbols / санітизація з separators
src/views/meter/*                          # роздільники й тексти
src/views/legal/use-legal-language.ts      # = мова застосунку
src/views/profile/language-row.tsx         # НОВЕ: рядок «Мова» в профілі
src/views/profile/language-option-card.tsx # НОВЕ (або RadioCard з @/components)
src/views/**, src/components/**            # тексти → useI18n()

src/app/(tabs)/profile/language.tsx        # НОВЕ: екран «Мова»
src/app/(tabs)/profile/_layout.tsx         # маршрут language
src/app/**/_layout.tsx                     # заголовки й назви табів з useI18n()
src/app/**                                 # усі екрани з таблиці обсягу spec.md

docs/patterns/localization.md              # НОВЕ: як додавати тексти, useI18n, формати, правила для сервісів
docs/patterns/{README,preferences,pickers,amount-input,meter-reading,web-documents,test-ids}.md
.specify/memory/constitution.md            # принцип V (через /speckit-constitution)
.claude/skills/ui-check/flows/language.flow   # НОВЕ
```

**Structure Decision**: Один Expo-проєкт. Переклади й мовні формати збираються в новому `src/i18n/` (не-маршрутний код, принцип II); екрани змінюються на місці. Dev-екран `src/app/(tabs)/(objects)/preview.tsx` (галерея шрифтів і компонентів) не перекладається — він не входить у користувацький інтерфейс.

## Порядок робіт (для `/speckit-tasks`)

1. Конституція (принцип V) → `/speckit-constitution`.
2. Основа: `src/i18n` (типи, `uk`/`en` порожні групи, plural, format, device-language), налаштування мови в `PreferencesProvider`, `app.json`.
3. Екран «Мова» + рядок у профілі (US2) — після цього перемикання вже видно на профілі.
4. Переклад екранів групами з таблиці обсягу (US1): онбординг і вхід → таби й навбари → обʼєкти й послуги → місяць, показник, сума, рахунок (з форматами й полями введення) → аналітика → відключення (з сповіщеннями) → профіль.
5. Юридичні документи (US3).
6. Канвас (US4).
7. Патерни, ui-check flow, перевірка 375 pt обома мовами, lint і typecheck.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| Принцип V «Інтерфейс застосунку український» | Фіча прямо вимагає англійського інтерфейсу для неукраїномовних користувачів і рецензента App Store | Лишити інтерфейс українським і перекладати лише документи (як у 016) — не виконує запит; знімається поправкою конституції до 1.1.0 першою задачею |

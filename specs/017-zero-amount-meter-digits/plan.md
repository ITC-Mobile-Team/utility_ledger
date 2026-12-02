# Implementation Plan: Сума 0 ₴ за рахунком, анімація цифр суми і нові барабани лічильників

**Branch**: `feature/counters-update` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/017-zero-amount-meter-digits/spec.md`

## Summary

Три незалежні частини.

1. **0 ₴.** Шар даних уже розрізняє «немає суми» (`undefined`/`null`) і 0: статус місяця, розрахунок, рядок «0,00 ₴», чип останньої суми працюють з нулем без змін. Блокує лише екран `amount.tsx` (`hasAmount = amount > 0`). Змінюємо умову на `amount !== null` і додаємо підказку «Без платежу за <місяць>». Аналітика лишається як є: нуль — нульова витрата (специфікацію уточнено).
2. **Світло 9/2.** `getMeterFormat` для `single`/`dayNight` → `{ length: 9, fractionDigits: 2 }`. Решта коду параметризована форматом ще з spec 011; 9 клітинок по ≈ 30 pt уміщаються на 375 pt.
3. **Анімація цифр суми.** `AmountInput` малює суму окремими символами з layout-анімаціями Reanimated: поява `FadeInDown`, стирання `FadeOutDown`, зсув `LinearTransition`, усе ≤ 220 мс. Стабільні ключі (індекс у сирому значенні, `comma`, `sep-N`, `placeholder`) анімують лише змінений символ. Перший рендер — без анімації (`LayoutAnimationConfig skipEntering`), підстановка з чипа — один перехід усього рядка, «Зменшити рух» — через `ReduceMotion.System`. `adjustsFontSizeToFit` замінюємо власним масштабом за виміряною шириною.

У тій самій зміні: патерни `amount-input.md` і `meter-reading.md`, `meter.flow` і новий `amount.flow`. Канвас уже оновлено на етапі специфікації (10–10d, 10e–10h). Деталі — [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript ~6.0, React 19.3, React Native 0.88, Expo SDK 58

**Primary Dependencies**: наявні `react-native-reanimated` 4.7.1 (layout animations), `react-native-keyboard-controller`, `expo-router`; нових немає

**Storage**: Firestore `users/{uid}/amounts`, `readings` і локальне сховище — формат без змін; `amount: 0` тепер допустимий

**Testing**: `ui-check` (`meter.flow`, новий `amount.flow`, iOS Simulator), ручна перевірка анімації за [quickstart.md](quickstart.md), `npx expo lint`, `npx tsc --noEmit`

**Target Platform**: iOS і Android (Expo, CNG)

**Project Type**: mobile-app

**Performance Goals**: анімації на UI-потоці (Reanimated), 60 fps; кожна ≤ 0,25 с; введення не чекає завершення анімації

**Constraints**: 9 клітинок світла в один рядок від 375 pt; сума до «999 999,99 ₴» уміщається в ширину; при «Зменшити рух» без руху

**Scale/Scope**: 2 екрани (`amount.tsx`, `reading.tsx` — лише через формат), 1 компонент (`AmountInput`), 1 функція формату, 2 патерни, 2 flow

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Статус | Як дотримано |
|---|---|---|
| I. Expo за документацією версії | ✅ | Expo API не зачіпаються; API Reanimated звірено з типами встановленої 4.7.1; нових залежностей немає |
| II. Expo Router і `src/` | ✅ | Анімація в `src/views/amount/`, формат у `src/services/ledger/`; у `src/app/` лише логіка екрана суми |
| III. CNG | ✅ | Нативних змін немає, **development build не потрібна**: доставка OTA (`eas update`) |
| IV. Дизайн і патерни | ✅ | Артборди 10, 10a–10d (світло 9 клітинок), 10e–10h (0 ₴, анімація появи й стирання) оновлено. `docs/patterns/amount-input.md` (0 ₴, анімація, масштаб) і `meter-reading.md` (світло 9/2) оновлюються в тій самій зміні — окремі задачі |
| V. Українська мова | ✅ | Артефакти українською; новий текст «Без платежу за <місяць>» |
| VI. Lint і typecheck | ✅ | Остання задача — `npx expo lint` і `npx tsc --noEmit` |

Порушень немає.

**Повторна перевірка після Phase 1**: дизайн не додав залежностей і нативних змін. Новий підхід до анімації описується в `amount-input.md`; окремий загальний патерн не потрібен — правило `reanimated.md` (shared values через `get()`/`set()`) дотримується, бо анімації декларативні. Гейти пройдено.

## Project Structure

### Documentation (this feature)

```text
specs/017-zero-amount-meter-digits/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── interfaces.md
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/app/(tabs)/(objects)/[objectId]/[month]/amount.tsx   # hasAmount = amount !== null; підказка «Без платежу за …»
src/views/amount/amount-input.tsx                         # рядок символів з layout-анімаціями, ключі, generation для чипа, масштаб, accessibilityLabel
src/services/ledger/meter-format.ts                       # світло { length: 9, fractionDigits: 2 }; коментарі
src/app/(tabs)/(objects)/[objectId]/[month]/reading.tsx   # лише коментар про формат світла
src/views/meter/meter-digit.tsx                           # лише коментар «7 клітинок світла» → 9
docs/patterns/amount-input.md                             # 0 ₴, підказка, анімація символів, масштаб довгої суми
docs/patterns/meter-reading.md                            # світло 9 клітинок / 2 червоні, 7 цілих
.claude/skills/ui-check/flows/meter.flow                  # «9 цифр», знімок барабана
.claude/skills/ui-check/flows/amount.flow                 # новий: 0 ₴ → збереження → «0,00 ₴»
```

Без змін коду (перевірено): `billing.ts` (`getAmount`, `getLastAmountBefore`, `isMissing`, `calculateMonth`), `[month]/index.tsx` (`RowValue`), `analytics/summary.ts`, `service-form.tsx` (`sanitizeReadingInput` бере формат), `meter-reading-input.tsx` (проміжок 4 pt при > 6 клітинках), Firestore-правила.

**Structure Decision**: мобільний застосунок з одним пакетом; зміни в одному екрані, одному компоненті, одній функції формату та документації.

## Complexity Tracking

Не потрібно: порушень конституції немає.

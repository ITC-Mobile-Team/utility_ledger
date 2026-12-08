# Implementation Plan: Швидкі дії з іконки застосунку

**Branch**: `feature/quick-actions` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/019-home-quick-actions/spec.md`

## Summary

Меню довгого натискання на іконку застосунку (iOS Quick Actions, Android App Shortcuts) з чотирма динамічними діями: адреса швидких дій → її екран; «Розрахунок» останнього доданого місяця цієї адреси; «Світло» зі стартовою чергою; «Аналітика». Адресу вибирають у профілі рядком «Адреса для швидких дій» («Остання додана» типово або конкретна адреса), вибір — поле профілю в акаунті. Модуль — `expo-quick-actions` (офіційного в SDK 58 немає, [research.md](research.md#r1-модуль-для-швидких-дій)); перехід — власні хуки з чергою дії, що поважають `Stack.Protected`, стартову вкладку й історію «Назад».

## Technical Context

**Language/Version**: TypeScript 5, React 19 з React Compiler, Expo SDK 58 (`expo@^58.0.14`), Expo Router 58

**Primary Dependencies**: новий `expo-quick-actions` (через `npx expo install`) з iOS-латкою через dev-залежність `patch-package` ([R8](research.md#r8-холодний-запуск-на-ios-і-латка-expo-quick-actions)); наявні `expo-router`, `@expo/ui` (меню рядка профілю), `@react-native-firebase/firestore`

**Storage**: Firestore `users/{uid}` — нове поле `quickActionObjectId` у профілі; офлайн-кеш SDK

**Testing**: `npx expo lint`, `npx tsc --noEmit`; ручна перевірка меню іконки й `ui-check` для екранів ([quickstart.md](quickstart.md))

**Target Platform**: iOS 26 (і старші, що підтримує SDK 58) та Android; web — без швидких дій (no-op)

**Project Type**: mobile-app (Expo, CNG)

**Performance Goals**: перехід за дією з холодного запуску ≤ 3 с (SC-001) — у межах наявного splash; `setItems` лише при зміні набору

**Constraints**: ≤ 4 дій; `subtitle` лише iOS; Android — лише динамічні дії; нова development build

**Scale/Scope**: 1 новий рядок профілю, 4 зачеплені маршрути, ~8 нових/змінених файлів у `src/`, новий патерн

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Статус | Як виконано |
| --- | --- | --- |
| I. Expo за документацією версії | ✅ | Перевірено індекс `llms.txt` і `v58.0.0` — офіційного модуля немає; сторонній `expo-quick-actions` обґрунтовано в R1; встановлення `npx expo install`; ризик сумісності з SDK 58 — перша задача з `npx expo-doctor`. Стороння dev-залежність `patch-package` (через `npx expo install … -- --save-dev`, `postinstall`) — обґрунтовано в R8: в Expo немає засобу латати нативний код пакета, а без латки дія холодного запуску на iOS губиться |
| II. Expo Router і `src/` | ✅ | Логіка в `src/services/quick-actions/`, хуки в `src/hooks/`, рядок у `src/views/profile/`; у `src/app/` лише виклики хуків, `anchor` у `(objects)/_layout.tsx` і читання параметра на `(outages)/index.tsx` |
| III. CNG | ✅ | Лише плагін `expo-quick-actions` і `androidIcons` в `app.json`; `ios/`/`android/` не редагуються; латка змінює нативний Swift-код пакета в `node_modules`, а не згенеровані каталоги. **Потрібна нова development build** (і після кожної зміни латки), OTA недостатньо |
| IV. Дизайн і патерни | ✅ | Артборди «16 · Профіль» і темна версія — додати рядок «Адреса для швидких дій» під «Стартова вкладка» (задача на канвас). Патерни: `pickers.md` (короткий вибір — нативне меню), `navigation.md` (`useRouter`), `tab-bar.md` (стартова вкладка), `outage-providers.md` (стартова черга), `user-data.md` (профіль у Firestore), `localization.md`, `test-ids.md`, `buttons.md`. Новий патерн `docs/patterns/quick-actions.md` + індекс `README.md`; доповнення в `tab-bar.md` (пріоритет дії над стартовою вкладкою) |
| V. Дві мови | ✅ | Нова група `src/i18n/{uk,en}/quick-actions.ts`; назва адреси не перекладається; місяць у підзаголовку — через `format` |
| VI. Lint і typecheck | ✅ | Остання задача `tasks.md` |

Повторна перевірка після Phase 1: порушень немає, Complexity Tracking не потрібен.

## Project Structure

### Documentation (this feature)

```text
specs/019-home-quick-actions/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/quick-actions.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
app.json                                         # плагін expo-quick-actions + androidIcons
assets/images/quick-actions/                     # 4 адаптивні іконки Android (R2)
src/services/quick-actions/
├── index.ts                                     # QuickActions-обгортка: setItems, initial, addListener
├── index.web.ts                                 # no-op
├── target.ts                                    # resolveQuickActionTarget (data-model)
├── items.ts                                     # buildQuickActionItems
└── pending.ts                                   # черга дії
src/hooks/
├── use-quick-action-capture.ts                  # RootNavigator: initial + listener, guard входу
├── use-quick-action-navigation.ts               # (tabs)/_layout: перехід за дією
└── use-open-start-tab.ts                        # пропуск, якщо є дія в черзі
src/views/quick-actions-sync.tsx                 # QuickActionsSync у AppProviders
src/views/app-providers.tsx                      # + <QuickActionsSync />
src/views/profile/quick-action-object-row{,.ios,.android}.tsx + -content.tsx
src/services/profile/{types,firestore-profile-repository,local-profile-repository}.ts  # quickActionObjectId
src/providers/profile-provider.tsx               # setQuickActionObject
src/app/_layout.tsx                              # useQuickActionCapture()
src/app/(tabs)/_layout.tsx                       # useQuickActionNavigation()
src/app/(tabs)/(objects)/_layout.tsx             # unstable_settings = { anchor: 'index' }
src/app/(tabs)/(outages)/index.tsx               # параметр `at` → стартова черга
src/app/(tabs)/profile/index.tsx                 # рядок «Адреса для швидких дій»
src/i18n/{uk,en}/quick-actions.ts + index        # тексти
docs/patterns/quick-actions.md, README.md, tab-bar.md
```

**Structure Decision**: одна кодова база Expo; нова доменна логіка — окремий сервіс `quick-actions` з чистими функціями (`target`, `items`), платформна частина ізольована в `index.ts`/`index.web.ts`.

## Complexity Tracking

Порушень конституції немає.

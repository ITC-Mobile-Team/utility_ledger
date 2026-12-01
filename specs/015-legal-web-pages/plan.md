# Implementation Plan: Документи з опублікованих сторінок

**Branch**: `feature/legal` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/015-legal-web-pages/spec.md`

## Summary

«Політика конфіденційності» й «Умови використання» перестають малювати вбудований текст: один спільний екран документа показує опубліковану сторінку GitHub Pages у WebView (`react-native-webview`) під звичним навбаром. Сторінка відкривається з `?embed=1&theme=…` — генератор HTML додає їй режим без шапки, навігації й футера, з прозорим фоном і палітрою застосунку. WebView без власного скролу, його висоту задає документ, тож навбар згортається як на інших екранах. Помилка мережі чи HTTP → повідомлення з «Спробувати ще», без збережених версій. Посилання всередині відкриваються в браузерному вікні або пошті. Той самий екран відкривається з профілю й з екрана входу (нові маршрути в `(auth)`). Потрібна нова development build і новий бінарник. Деталі — [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript (strict), React 19 / React Native 0.88, Expo SDK 58 (`expo@^58.0.14`)

**Primary Dependencies**: **нове** `react-native-webview` (14.0.1 для SDK 58, `npx expo install`); Expo Router, `expo-web-browser` (уже є), `Linking` з React Native.

**Storage**: немає; офлайн-копій не зберігаємо (типовий HTTP-кеш WebView).

**Testing**: тестового раннера немає; `ui-check` у iOS Simulator (новий `legal.flow`), ручна перевірка на Android-емуляторі, покадровий запис для SC-004 ([quickstart.md](quickstart.md)).

**Target Platform**: iOS і Android. Web — поза обсягом (WebView на web не підтримується; маршрути документа на web не відкриваються з UI).

**Project Type**: mobile-app

**Performance Goals**: документ видно ≤ 3 с з нормальним інтернетом (сторінка ~7 КБ без зовнішніх ресурсів); помилка без мережі ≤ 10 с (власний тайм-аут).

**Constraints**: без білого кадру на темній темі; опубліковані сторінки в браузері без змін вигляду; адреси — лише з `src/constants/legal.ts`.

**Scale/Scope**: 2 документи, 4 тонкі маршрути, 1 спільний екран, правка генератора HTML.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Перевірка | Статус |
|---|---|---|
| I. Expo за документацією версії | `react-native-webview` звірено з `docs.expo.dev/versions/v58.0.0/sdk/webview/` (рекомендована 14.0.1, входить в Expo Go); пропси — з `react-native-webview/docs/Reference.md`. Встановлення лише `npx expo install react-native-webview`. Вбудованого модуля Expo для HTML в екрані немає, `expo-web-browser` не дає екрана з нашим навбаром (research R1). | ✅ |
| II. Expo Router і `src/` | Маршрути — тонкі файли в `src/app/(tabs)/profile/` і `src/app/(auth)/`; екран і логіка — `src/views/legal/`. | ✅ |
| III. CNG | `ios/`/`android/` не чіпаємо, config plugin для `react-native-webview` не потрібен. **Потрібна нова development build** і новий бінарник для сторів; OTA на наявні збірки не доставляється. | ✅ (з приміткою) |
| IV. Дизайн і патерни | Артборди «18 · Політика конфіденційності» (`Privacy.dc.html`) і «19 · Умови використання» (`Terms.dc.html`) — навбар, фон, картка; вміст картки тепер з сайту. На канвасі оновити тексти-підписи артбордів («вміст — опублікована сторінка») і додати стан помилки «18a · Документ — немає зʼєднання». Новий патерн `docs/patterns/web-documents.md` + індекс `README.md`; оновити `docs/legal-pages.md` (режим `embed`) і `docs/patterns/test-ids.md` (новий екран). | ✅ |
| V. Українська мова | Тексти UI: «Не вдалося завантажити документ», «Перевірте зʼєднання з інтернетом і спробуйте ще раз», «Спробувати ще». Артефакти українською. | ✅ |
| VI. Lint і typecheck | Остання задача — `npx expo lint` і `npx tsc --noEmit`. | ✅ |

Порушень немає — Complexity Tracking не заповнюється.

**Після Phase 1**: контракт сторінки ([contracts/embed-page.md](contracts/embed-page.md)) зворотно сумісний — без параметрів сторінки в браузері не змінюються; нових маршрутів поза групами немає; єдина нова залежність — `react-native-webview`. ✅

## Project Structure

### Documentation (this feature)

```text
specs/015-legal-web-pages/
├── spec.md
├── plan.md              # цей файл
├── research.md          # R1–R10
├── data-model.md        # LegalPage, стани екрана, повідомлення сторінки
├── quickstart.md        # перевірка на iOS/Android
├── contracts/
│   ├── embed-page.md    # параметри ?embed/theme, повідомлення висоти, правила посилань
│   └── ui.md            # тексти, стани, testID
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/constants/legal.ts                 # + legalPages: { privacy, terms } → { title, url }; privacyPolicy/termsOfUse лишаються для генератора
src/views/legal/
├── index.ts
├── legal-web-document.tsx             # НОВЕ: NavigationView + WebView, стани loading/ready/error, тема, посилання
└── legal-web-script.ts                # НОВЕ: injectedJavaScript (ResizeObserver → postMessage height), buildEmbedUrl(url, scheme)
src/views/profile/legal-document.tsx   # ВИДАЛИТИ; прибрати експорт з src/views/profile/index.ts
src/views/legal-notice.tsx             # openBrowserAsync → router.push('/terms' | '/privacy')
src/app/(tabs)/profile/privacy.tsx     # <LegalWebDocument page='privacy' testID='privacy.screen' />
src/app/(tabs)/profile/terms.tsx       # <LegalWebDocument page='terms' testID='terms.screen' />
src/app/(auth)/privacy.tsx             # НОВЕ, як вище
src/app/(auth)/terms.tsx               # НОВЕ, як вище
src/app/(auth)/_layout.tsx             # + Stack.Screen privacy, terms
scripts/build-legal-pages.mts          # + embed-скрипт у <head>, CSS [data-embed], палітра з src/constants/colors.ts
legal/privacy.html, legal/terms.html   # перегенерувати (npm run legal:build)
package.json                           # + react-native-webview
.claude/skills/ui-check/flows/legal.flow  # НОВЕ: профіль → документ, екран входу → документ (шлях — як у наявних .flow)
docs/patterns/web-documents.md         # НОВЕ: патерн; + рядок у docs/patterns/README.md
docs/patterns/test-ids.md, docs/legal-pages.md  # оновити
```

**Structure Decision**: один екран у `src/views/legal/`, чотири маршрути-обгортки в двох групах (research R9). Сторінка й застосунок спілкуються лише через URL-параметри та одне повідомлення висоти.

## Порядок робіт

1. Генератор HTML: режим `embed` + палітра, перегенерувати `legal/`, задеплоїти Pages (влити в `main` або запустити workflow) — без цього застосунок покаже шапку сайту.
2. `npx expo install react-native-webview`, нова development build (iOS Simulator + Android-емулятор).
3. `LegalWebDocument` і маршрути профілю → потім `(auth)` і `LegalNotice`.
4. Канвас (18, 19, 18a), патерн і документація.
5. `ui-check`, Android вручну, lint і typecheck.

## Complexity Tracking

Не потрібно.

---

description: "Task list for 015-legal-web-pages"
---

# Tasks: Документи з опублікованих сторінок

**Input**: Design documents from `/specs/015-legal-web-pages/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/embed-page.md](contracts/embed-page.md), [contracts/ui.md](contracts/ui.md), [quickstart.md](quickstart.md)

**Tests**: автотестів специфікація не вимагає, тестового раннера в проєкті немає. Перевірка: `ui-check` (`legal.flow`), ручні сценарії [quickstart.md](quickstart.md) на iOS Simulator і Android-емуляторі, lint і typecheck.

**Organization**: US1 — політика з профілю (P1, MVP), US2 — умови з профілю (P1), US2a — документи з екрана входу (P2), US3 — немає мережі (P2), US4 — посилання в документі (P3). Перед версткою прочитати `docs/patterns/test-ids.md`, `docs/patterns/navigation-bar-title.md`, `docs/patterns/tab-bar.md`, `docs/patterns/preferences.md` (тема) і артборди «18 · Політика конфіденційності» (`Privacy.dc.html`), «19 · Умови використання» (`Terms.dc.html`) — канвас у `docs/design.md`. Перед кодом з WebView звірити пропси з `docs.expo.dev/versions/v58.0.0/sdk/webview/` і `react-native-webview/docs/Reference.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна виконувати паралельно (різні файли, без залежностей)
- **[Story]**: US1, US2, US2a, US3, US4 зі [spec.md](spec.md)

---

## Phase 1: Setup

**Purpose**: нативний модуль і збірка

- [X] T001 Встановити `react-native-webview` командою `npx expo install react-native-webview` (рекомендована для SDK 58 — 14.0.1); перевірити, що в `package.json` зʼявилась залежність, а `npx expo-doctor` не скаржиться. `app.json` і `ios/`/`android/` не чіпати (config plugin не потрібен)
- [X] T002 Зібрати нову development build з модулем: `npx expo run:ios` (iOS Simulator) і `npx expo run:android` (емулятор); переконатися, що застосунок запускається. Без цієї збірки екрани з WebView падають — OTA на старі збірки не доставляється (plan, принцип III)

---

## Phase 2: Foundational

**Purpose**: режим `embed` опублікованих сторінок, конфігурація документів і допоміжний код WebView — спільні для всіх історій

**⚠️ CRITICAL**: жодна історія не починається до завершення фази

- [X] T003 [P] У `scripts/build-legal-pages.mts` для сторінок документів (`privacy.html`, `terms.html`; `index.html` не змінюється) додати режим embed за [contracts/embed-page.md](contracts/embed-page.md): (1) у `<head>` перед `<style>` синхронний `<script>`, що читає `URLSearchParams(location.search)`: якщо `embed === '1'` — ставить `document.documentElement.dataset.embed = ''` і `dataset.theme = theme === 'dark' ? 'dark' : 'light'`; (2) у `STYLE` правила `[data-embed] header, [data-embed] nav, [data-embed] footer { display: none }`, `[data-embed] main { margin: 0; padding: 0; max-width: none }`, `[data-embed] body { background: transparent }`, `[data-embed] .card { box-shadow: none; border-radius: 22px; padding: 22px 20px }`; (3) змінні для `[data-embed][data-theme=light]` і `[data-embed][data-theme=dark]` з `colors.light`/`colors.dark` (`import { colors } from '../src/constants/colors.ts'`): `--surface` ← `surface`, `--text` ← `ink`, `--muted` ← `muted`, `--line` ← `line`, `--accent-soft` ← `purpleSoft`, `--accent` ← `purpleInk`, і `color-scheme: light` / `dark` відповідно — ці правила мають перекривати `@media (prefers-color-scheme: dark)`; (4) у `@supports (font: -apple-system-body)` для `[data-embed]`: `html { font: -apple-system-body }`, заголовки `h2` у `em` (research R8). Без `embed=1` вигляд сторінок не змінюється
- [X] T004 Запустити `npm run legal:build`, переглянути diff `legal/privacy.html` і `legal/terms.html` (змінились лише `<head>`-скрипт і CSS), відкрити локально `legal/privacy.html`, `legal/privacy.html?embed=1&theme=dark` і `?embed=1&theme=light` у браузері: без параметрів — як раніше; з embed — без шапки, навігації й футера, прозорий фон, кольори застосунку. Закомітити `scripts/` і `legal/` одним комітом
- [ ] T004a Доставити режим embed на GitHub Pages до перевірок US1–US3: окремий PR лише з `scripts/build-legal-pages.mts` і `legal/` у `main` (пушити й створювати PR — лише з дозволу користувача). Після злиття workflow «Legal pages» деплоїть сторінки сам. Перевірити в браузері `https://itc-mobile-team.github.io/utility_ledger/privacy.html?embed=1&theme=dark` — шапки немає, картка темна; без параметра сторінка як раніше. До злиття перевіряти з локальною адресою (T005, [quickstart.md](quickstart.md) «Передумови»)
- [X] T005 [P] У `src/constants/legal.ts` додати `export type LegalPageId = 'privacy' | 'terms'` і `export const legalPages: Record<LegalPageId, { title: string; url: string }>` з `title` = `privacyPolicy.title` / `termsOfUse.title` і `url` = `PRIVACY_URL` / `TERMS_URL` (FR-002: адреси лише звідси). `LEGAL_BASE_URL` = `process.env.EXPO_PUBLIC_LEGAL_BASE_URL || 'https://itc-mobile-team.github.io/utility_ledger'` — локальна адреса для dev-збірки (`npx serve legal`); у production змінна не задана. Файл лишається без імпортів (його читає й генератор, `process.env` є і в Node)
- [X] T006 [P] Створити `src/views/legal/legal-web-script.ts`: `buildEmbedUrl(url: string, scheme: 'light' | 'dark'): string` → `${url}?embed=1&theme=${scheme}`; `HEIGHT_SCRIPT` — рядок для `injectedJavaScript`: функція `post()` шле `window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'height', value: Math.ceil(document.documentElement.scrollHeight) }))` лише коли значення змінилось, викликається одразу і з `new ResizeObserver(post).observe(document.documentElement)`, рядок закінчується `true;`; `themeScript(scheme)` → `document.documentElement.dataset.theme='${scheme}';true;`; `parseHeightMessage(data: string): number | null` — `JSON.parse` у try/catch, приймає лише `{ type: 'height', value: number > 0 }`, інакше `null` (data-model: «Невідомі чи непарсувані повідомлення ігноруються»)

**Checkpoint**: сторінки з `?embed=1` у браузері без шапки й з палітрою застосунку; typecheck проходить

---

## Phase 3: User Story 1 — Політика конфіденційності з профілю (Priority: P1) 🎯 MVP

**Goal**: «Профіль → Політика конфіденційності» показує опубліковану сторінку в застосунку під навбаром

**Independent Test**: з інтернетом відкрити документ — `privacy.web` ≤ 3 с, дата «Оновлено» = сайт, шапки сайту немає, навбар згортається при прокрутці, «Назад» → профіль

- [X] T007 [US1] Створити `src/views/legal/legal-web-document.tsx` з компонентом `LegalWebDocument({ page, testID }: { page: LegalPageId; testID: string })` (`testID` — корінь на кшталт `privacy.screen`; похідні testID — корінь без `.screen` + `.loading`/`.web`, див. [contracts/ui.md](contracts/ui.md)): `NavigationView` з `type='short'`, `title={legalPages[page].title}`, `barType='purple'`, `contentInsets={{ bottom: 34 }}`, `testID`; усередині `WebView` з `source={{ uri: buildEmbedUrl(url, scheme) }}` (`scheme` з `useColorScheme() ?? 'light'`, береться лише при монтуванні/новому `key`), `scrollEnabled={false}`, `injectedJavaScript={HEIGHT_SCRIPT}`, `onMessage` → `parseHeightMessage` → `setHeight` (оновлювати лише при різниці > 1), `style={{ height, backgroundColor: 'transparent', opacity: status === 'ready' ? 1 : 0 }}`, `dataDetectorTypes='none'`, `testID={`${base}.web`}`. Стан `status: 'loading' | 'ready'` за [data-model.md](data-model.md): `ready` лише коли є `onLoadEnd` і перша висота. Поки `loading` — індикатор (`ActivityIndicator` кольору `muted`) по центру видимої області з `testID={`${base}.loading`}`, без білого фону (фон дає `NavigationView`). На web (`Platform.OS === 'web'`) WebView не рендериться: компонент одразу викликає `openBrowserAsync(legalPages[page].url)` (без `embed`) і `router.back()`
- [X] T008 [US1] У `LegalWebDocument` (`src/views/legal/legal-web-document.tsx`) при зміні `useColorScheme()` у стані `ready` викликати `webViewRef.current?.injectJavaScript(themeScript(scheme))` без перезавантаження (research R4, FR-006); у стані `loading` нічого не робити (наступне завантаження візьме нову тему)
- [X] T009 [US1] Створити `src/views/legal/index.ts` з експортом `LegalWebDocument` і замінити вміст `src/app/(tabs)/profile/privacy.tsx` на `<LegalWebDocument page='privacy' testID='privacy.screen' />` (імпорт з `@/views/legal`, без `privacyPolicy`)
- [ ] T010 [US1] Перевірити в iOS Simulator (development build з T002): відкрити «Профіль → Політика конфіденційності» — сторінка без шапки, картка кольору `surface` на фоні `bg`, навбар згортається, «Назад» і свайп назад працюють, на темній темі під час відкриття немає білого кадру; звірити з артбордом «18 · Політика конфіденційності» (навбар, відступи картки). Записати висновки, якщо прозорий фон WebView не спрацював (research R5)

**Checkpoint**: MVP — політика з профілю показує опубліковану сторінку

---

## Phase 4: User Story 2 — Умови використання з профілю (Priority: P1)

**Goal**: «Профіль → Умови використання» поводиться так само

**Independent Test**: відкрити документ — `terms.web` з вмістом `terms.html`

- [X] T011 [P] [US2] Замінити вміст `src/app/(tabs)/profile/terms.tsx` на `<LegalWebDocument page='terms' testID='terms.screen' />` (імпорт з `@/views/legal`, без `termsOfUse`)

**Checkpoint**: обидва документи профілю — з сайту

---

## Phase 5: User Story 2a — Документи з екрана входу (Priority: P2)

**Goal**: «умови» й «політику приватності» на екрані входу відкривають той самий екран документа, «Назад» → екран входу

**Independent Test**: вийти з акаунта, натиснути «умови» — `signIn.terms.web`; «Назад» — екран входу, вхід не відбувся

- [X] T012 [P] [US2a] Створити `src/app/(auth)/privacy.tsx` (`<LegalWebDocument page='privacy' testID='signIn.privacy.screen' />`) і `src/app/(auth)/terms.tsx` (`<LegalWebDocument page='terms' testID='signIn.terms.screen' />`)
- [X] T013 [US2a] У `src/app/(auth)/_layout.tsx` додати `<Stack.Screen name='privacy' />` і `<Stack.Screen name='terms' />` після `auth-error`
- [X] T014 [US2a] У `src/views/legal-notice.tsx` замінити `openBrowserAsync(url)` на `router.push('/terms')` / `router.push('/privacy')` (`router` з `expo-router`, обгортка `guardPress` лишається); проп `url` у `TextLink` замінити на `href: '/terms' | '/privacy'`; прибрати імпорти `openBrowserAsync`, `PRIVACY_URL`, `TERMS_URL`, якщо вони більше не потрібні
- [ ] T015 [US2a] Перевірити в iOS Simulator: вийти з акаунта, на екрані входу «умови» → «Умови використання» з сайту, «Назад» → екран входу; «політику приватності» → «Політика конфіденційності»; таб-бару немає, стан входу не змінився

**Checkpoint**: документ однаковий з профілю й з екрана входу

---

## Phase 6: User Story 3 — Немає інтернету або сайт недоступний (Priority: P2)

**Goal**: замість порожнього екрана — повідомлення й «Спробувати ще»; ніяких збережених чи вбудованих версій

**Independent Test**: режим «у літаку» → `….error` ≤ 10 с; мережа повернулась → «Спробувати ще» → `….web`

- [X] T016 [US3] У `src/views/legal/legal-web-document.tsx` додати стан `error` за [data-model.md](data-model.md): перехід з `loading` по `onError`, по `onHttpError` з `nativeEvent.statusCode >= 400` і по тайм-ауту 10 с без `ready` (таймер скасовується при `ready`, помилці й розмонтуванні); у `error` WebView не рендериться, показується блок по центру: заголовок «Не вдалося завантажити документ» (`font='heading'`, `testID={`${base}.error`}` на контейнері), пояснення «Перевірте зʼєднання з інтернетом і спробуйте ще раз.» (`color='muted'`, `align='center'`), `ActionButton` «Спробувати ще» з `testID={`${base}.retry`}` — інкрементує `key` WebView, скидає висоту й ставить `loading`. Не використовувати `renderError`/`startInLoadingState` бібліотеки; не вмикати офлайн-режими кешу (`cacheMode`) — research R6
- [X] T017 [US3] Перевірити в iOS Simulator: вимкнути мережу, відкрити документ — помилка ≤ 10 с; увімкнути — «Спробувати ще» показує сторінку. Тимчасово змінити `LEGAL_BASE_URL` у `src/constants/legal.ts` на неіснуючий шлях — той самий стан помилки замість сторінки 404 GitHub; повернути адресу
- [ ] T018 [US3] Додати на канвас дизайну (`docs/design.md`, інструмент Artifact) артборд «18a · Документ — немає зʼєднання» за станом з T016 і оновити підписи артбордів 18 і 19: вміст картки — опублікована сторінка; опублікувати канвас лише після згоди користувача

**Checkpoint**: без мережі — зрозумілий стан і повтор

---

## Phase 7: User Story 4 — Посилання всередині документа (Priority: P3)

**Goal**: email → пошта, інші посилання → браузерне вікно; екран документа не підміняється

**Independent Test**: у політиці натиснути email — відкривається пошта; посилання на інший сайт — браузерне вікно, після закриття той самий документ

- [X] T019 [US4] У `src/views/legal/legal-web-document.tsx` додати `onShouldStartLoadWithRequest` за таблицею «Навігація» з [contracts/embed-page.md](contracts/embed-page.md): дозволити, якщо `origin + pathname` запиту дорівнює `origin + pathname` адреси документа (параметри й `#якір` ігнорувати); `mailto:` → `Linking.openURL(url)`, повернути `false`; інший `http:`/`https:` → `openBrowserAsync(url)` (`expo-web-browser`), повернути `false`; усе інше (`tel:`, `sms:` тощо) → `Linking.canOpenURL(url)` і, якщо можна, `Linking.openURL(url)`, повернути `false`. `originWhitelist` лишити типовим
- [ ] T020 [US4] Перевірити в iOS Simulator: email у документі відкриває пошту (на Simulator — системний діалог/помилка Mail, без змін екрана), будь-яке зовнішнє посилання відкривається в браузерному вікні, після закриття — той самий документ

**Checkpoint**: жодне посилання не підміняє документ

---

## Phase 8: Polish & Cross-Cutting

- [X] T021 [P] Видалити `src/views/profile/legal-document.tsx` і його експорт із `src/views/profile/index.ts`; переконатися пошуком, що `privacyPolicy`/`termsOfUse` імпортують лише `src/constants/legal.ts` (через `legalPages`) і `scripts/build-legal-pages.mts`
- [X] T022 [P] Створити `docs/patterns/web-documents.md` (WebView усередині `NavigationView` без власного скролу, висота з повідомлення сторінки, режим `?embed=1&theme=`, тема через `injectJavaScript`, стани loading/ready/error, тайм-аут 10 с, правила посилань, нова development build при додаванні модуля) і додати рядок в індекс `docs/patterns/README.md`
- [X] T023 [P] Оновити `docs/legal-pages.md`: режим embed і що його використовує застосунок (сторінки треба задеплоїти до релізу застосунку), кольори embed беруться з `src/constants/colors.ts` (після зміни палітри — `npm run legal:build`), екран входу тепер відкриває документ у застосунку
- [X] T024 [P] Оновити `docs/patterns/test-ids.md`: екрани документа — корінь `privacy.screen`/`terms.screen`/`signIn.privacy.screen`/`signIn.terms.screen`, похідні `.loading`, `.web`, `.error`, `.retry`; `LegalWebDocument` — проп `testID`
- [X] T025 Створити `.claude/skills/ui-check/flows/legal.flow` за форматом наявних `.flow` (див. `profile.flow`, `sign-out.flow`): профіль → `profile.privacy` → `privacy.web` → `navigationBar.back` → `profile.terms` → `terms.web` → назад; прогнати його через `ui-check`
- [ ] T026 Пройти сценарії 5–8 з [quickstart.md](quickstart.md): тема без білого кадру (покадровий запис), найбільший системний шрифт без горизонтальної прокрутки (iOS і Android), Android-емулятор — сценарії 1, 3, 5, 6 вручну; знайдені проблеми виправити в `src/views/legal/legal-web-document.tsx` або `scripts/build-legal-pages.mts`
- [ ] T027 У `specs/015-legal-web-pages/spec.md` поставити **Status**: Implemented і коротко підсумувати українською, що змінилося
- [X] T028 Запустити `npx expo lint` і `npx tsc --noEmit`, виправити всі помилки

---

## Dependencies & Execution Order

- **Setup (T001–T002)** → **Foundational (T003–T006)** → історії.
- T004 залежить від T003, T004a — від T004. T005 і T006 — незалежні від T003/T004.
- Перевірки T010, T015, T017 потребують або задеплоєних сторінок (T004a), або локальної адреси (`EXPO_PUBLIC_LEGAL_BASE_URL`, T005).
- **US1 (T007–T010)** залежить від Foundational; T008 і T009 — від T007.
- **US2 (T011)**, **US2a (T012–T015)** залежать лише від T007/T009 (експорт `@/views/legal`), між собою незалежні.
- **US3 (T016–T018)** і **US4 (T019–T020)** правлять той самий файл `legal-web-document.tsx` → послідовно після US1 (T016, потім T019); T018 (канвас) — паралельно з кодом.
- **Polish**: T021–T024 паралельно після всіх історій; T025–T026 після T021; T027, T028 — останні.

## Parallel Example

```text
# Після T002:
T003 (генератор) | T005 (legal.ts) | T006 (legal-web-script.ts)

# Після T009:
T011 (terms профілю) | T012 (маршрути (auth)) | T018 (канвас)

# Polish:
T021 | T022 | T023 | T024
```

## Implementation Strategy

1. **MVP**: Setup + Foundational (зокрема T004a — сторінки з embed у `main` якомога раніше) + US1 — політика з профілю з сайту. Перевірити й закомітити.
2. US2 (один файл) → US2a (екран входу) → US3 (помилка) → US4 (посилання), кожна історія — окремий коміт.
3. Polish: документація, патерн, `legal.flow`, Android, lint і typecheck.
4. Реліз: сторінки з embed уже на Pages (T004a), потім новий бінарник — OTA на старі збірки не підходить.

## Phase 9: Convergence

- [X] T029 Усунути падіння development build при запуску (dyld «Symbol not found: facebook::hermes::cdp::CDPDebugAPI::addConsoleMessage» у `React.framework`): застарілі розпаковані `ios/Pods/React-Core-prebuilt` (release, 15.10) і `ios/Pods/hermes-engine` (27.09) не відповідали Debug-конфігурації та версії з `ios/Podfile.lock`; видалити ці каталоги, `LANG=en_US.UTF-8 pod install`, перезібрати й переконатися, що застосунок стартує; записати симптом і виправлення в розділ «Web і збірка» `docs/patterns/web-documents.md` per plan: development build (partial)
- [X] T030 У `.claude/skills/ui-check/flows/profile.flow` після `wait id=privacy.screen` / `wait id=terms.screen` чекати `gone id=privacy.loading timeout=3` / `gone id=terms.loading timeout=3` перед `see` тексту документа: текст тепер приходить із WebView після завантаження per FR-001, FR-009 (partial)
- [X] T031 Вимкнути HTTP-кеш WebView у `src/views/legal/legal-web-document.tsx` (`cacheEnabled={false}`, Android `cacheMode='LOAD_NO_CACHE'`): без мережі екран показував раніше завантажену сторінку з кешу замість помилки; оновити research R6 у `docs/patterns/web-documents.md` per FR-005, Clarifications 2026-12-01 (contradicts)

## Phase 10: Convergence

- [X] T032 Перевірити HTTP-помилку з T017, яку пропущено: тимчасово вказати `EXPO_PUBLIC_LEGAL_BASE_URL` на шлях, якого немає на локальному сервері (наприклад `http://localhost:8090/missing`), відкрити документ у iOS Simulator — має бути `privacy.error`, а не сторінка 404; повернути адресу per FR-005, US3/AC3 (partial)
- [X] T033 У `src/views/legal/legal-web-document.tsx` для посилань, що не `mailto:` і не `http(s)`, викликати `Linking.openURL(target)` з `.catch` без попереднього `Linking.canOpenURL`: на iOS `canOpenURL` для `tel:`/`sms:` повертає `false` без `LSApplicationQueriesSchemes` в `app.json`, тож такі посилання мовчки ігноруються; оновити розділ «Посилання» в `docs/patterns/web-documents.md` і рядок «будь-що інше» в `specs/015-legal-web-pages/contracts/embed-page.md` per FR-007, US4 (partial)
- [X] T034 Узгодити локальну перевірку без деплою: `.claude/launch.json` (конфігурація `metro-local-legal`) не в репозиторії, а на неї посилаються `docs/patterns/web-documents.md` і `.claude/skills/ui-check/flows/legal.flow`; `specs/015-legal-web-pages/quickstart.md` радить `npx serve legal -l 8090`, а патерн — `python3 -m http.server 8090 -d legal`. Замінити посилання на launch.json явною командою (`EXPO_PUBLIC_LEGAL_BASE_URL=http://localhost:8090 npx expo start --port 8082` + `UI_METRO=http://localhost:8082` для `ui`) і в усіх трьох місцях лишити одну команду сервера per plan: Порядок робіт / quickstart «Передумови» (partial)
- [X] T035 Прогнати оновлений `.claude/skills/ui-check/flows/profile.flow` повністю (після T030 його не запускали) і виправити кроки, якщо документи чи статус «Світла» не проходять per FR-009, T030 (partial)

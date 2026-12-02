---

description: "Task list for 016-legal-pages-english"
---

# Tasks: Англійські версії юридичних сторінок

**Input**: Design documents from `/specs/016-legal-pages-english/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/site.md](contracts/site.md), [contracts/app-language.md](contracts/app-language.md), [quickstart.md](quickstart.md)

**Tests**: автотестів специфікація не вимагає, тестового раннера немає. Перевірка: структурна перевірка мов у генераторі (R4), ручні сценарії [quickstart.md](quickstart.md), `ui-check` (`legal.flow`) з мовою запуску `uk`/`en`, `curl` по живих адресах, lint і typecheck.

**Organization**: US1 — англійська політика (P1, MVP), US2 — англійські умови й підтримка (P1), US3 — перемикач мови (P2), US4 — мова документа в застосунку (P2). Перед правками прочитати `docs/legal-pages.md` і `docs/patterns/web-documents.md`; перед кодом з `expo-localization` звірити API з `https://docs.expo.dev/versions/v58.0.0/sdk/localization/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна виконувати паралельно (різні файли, без залежностей)
- **[Story]**: US1–US4 зі [spec.md](spec.md)

---

## Phase 1: Setup

**Purpose**: нативний модуль для мови пристрою

- [X] T001 Встановити `expo-localization` командою `npx expo install expo-localization` (для SDK 58 — ~58.0.5); перевірити залежність у `package.json` і `npx expo-doctor`. `app.json` і `ios/`/`android/` не чіпати — config plugin (`supportedLocales`) не потрібен (research R1)
- [X] T002 Зібрати нову development build: `npx expo run:ios`; переконатися, що застосунок запускається і `ios/Podfile.lock` містить `ExpoLocalization` (принцип III). Android — `npx expo run:android` перед перевіркою US4

---

## Phase 2: Foundational

**Purpose**: двомовне джерело текстів і двомовний генератор — спільні для всіх історій

**⚠️ CRITICAL**: жодна історія не починається до завершення фази

- [X] T003 У `src/constants/legal.ts` (файл лишається без імпортів) ввести модель з [data-model.md](data-model.md): `export type LegalLanguage = 'uk' | 'en'`; типи `LegalSupportContent` (`title`, `intro`, `contactTitle`, `contactBody`, `deleteTitle`, `deleteBody`, `documentsTitle`) і `LegalSiteContent` (`language`, `languageName`, `updated`, `privacy`, `terms`, `support`, `descriptions: { support; privacy; terms }`); `export const legalContent: Record<LegalLanguage, LegalSiteContent>`. Наявні українські `privacyPolicy`/`termsOfUse` перенести в `legalContent.uk` без змін тексту, крім: `badge` будується з `legalContent.uk.updated`; текст сторінки підтримки й описи `<meta description>` перенести зі `scripts/build-legal-pages.mts` у `legalContent.uk.support`/`descriptions`, а «Ми відповідаємо українською» замінити на «Ми відповідаємо українською або англійською» (research R7). `languageName: 'Українська'`, `updated: '1 грудня 2026 року'`. Тимчасово `legalContent.en` = копія українського вмісту з `language: 'en'`, `languageName: 'English'` — переклад у US1/US2
- [X] T004 У `src/constants/legal.ts` адреси: `export const LEGAL_SITE_URL = 'https://itc-mobile-team.github.io/utility_ledger'`; `LEGAL_BASE_URL = process.env.EXPO_PUBLIC_LEGAL_BASE_URL || LEGAL_SITE_URL`; `export const legalPageUrl = (page: LegalPageId, language: LegalLanguage) => language === 'uk' ? \`${LEGAL_BASE_URL}/uk/${page}.html\` : \`${LEGAL_BASE_URL}/${page}.html\``. `legalPages` лишити з українськими `title` (з `legalContent.uk`), поле `url` прибрати; `PRIVACY_URL`/`TERMS_URL` видалити й виправити всі використання (`grep -rn "PRIVACY_URL\|TERMS_URL\|legalPages" src scripts`). До T016 `src/views/legal/legal-web-document.tsx` тимчасово бере `legalPageUrl(page, 'uk')`, щоб застосунок не зламався
- [X] T005 У `scripts/build-legal-pages.mts` генерувати обидві мови за [contracts/site.md](contracts/site.md): цикл по `legalContent`; `en` → `legal/{index,privacy,terms}.html`, `uk` → `legal/uk/{index,privacy,terms}.html` (`mkdirSync(..., { recursive: true })`); `layout` приймає мову: `<html lang="${language}">`, `<title>` і `description` мовою сторінки, `<link rel="alternate" hreflang="en|uk|x-default">` з абсолютними адресами від `LEGAL_SITE_URL` (для підтримки — корінь каталогу, `x-default` → англійська); навігація, список документів на сторінці підтримки, футер — з `legalContent[language]`; посилання відносні в межах мови. Режим embed (скрипт і CSS) — без змін для обох мов. `.nojekyll` у корені `legal/`. Вивід — 6 рядків шляхів
- [X] T006 У `scripts/build-legal-pages.mts` перед будь-яким записом файлів перевірити структуру двох мов (research R4, «Правила валідації» в data-model): для `privacy` і `terms` — «однакова кількість `sections`; для кожного розділу з тим самим індексом — однакова наявність `body` і однакова довжина `items`». Розбіжність → `console.error` з назвою документа, номером розділу й тим, що не збігається, `process.exit(1)`, файли в `legal/` не змінюються
- [X] T007 Запустити `npm run legal:build`: 6 файлів; `legal/uk/privacy.html` і `legal/uk/terms.html` за змістом збігаються з попередніми `legal/privacy.html`/`terms.html` (diff — лише `lang`, `hreflang`, відносні шляхи); перевірити захист T006, тимчасово видаливши пункт `items` в одній мові (команда падає, `git status legal/` без змін). Закомітити `src/constants/legal.ts`, `scripts/`, `legal/`, `src/views/legal/legal-web-document.tsx` одним комітом; `npx tsc --noEmit` без помилок

**Checkpoint**: генератор пише 6 сторінок, українські в `uk/`, англійські поки з українським текстом

---

## Phase 3: User Story 1 — Англомовний читач відкриває політику конфіденційності (Priority: P1) 🎯 MVP

**Goal**: повний текст політики англійською за адресою `…/privacy.html`

**Independent Test**: `http://localhost:8090/privacy.html` — англійською, `lang="en"`, розділів і пунктів стільки ж, як в `uk/privacy.html`, email і дата збігаються; навігація веде на англійські сторінки

- [X] T008 [US1] Перекласти `legalContent.en.privacy` у `src/constants/legal.ts` з `legalContent.uk.privacy`: `title: 'Privacy Policy'`, `badge: \`Updated: ${…en.updated}\``, `updated: 'December 1, 2026'`, intro і всі 11 розділів зі збереженням кількості пунктів. Власні назви без змін (Utility Ledger, Apple, Google, Firebase Authentication, Cloud Firestore, Google Cloud, svitlo-proxy, svitlo.live); «ПАТ «Полтаваобленерго»» → "Poltavaoblenergo PJSC", Полтава/Кременчук → Poltava/Kremenchuk; «Уповноважений Верховної Ради України з прав людини» → "Ukrainian Parliament Commissioner for Human Rights"; назви кнопок і розділів застосунку — англійською з українським оригіналом у дужках: "Profile (Профіль)", "Delete Account (Видалити акаунт)" (research R7, edge case spec). `descriptions.privacy` англійською
- [X] T009 [US1] Перекласти англійські підписи навігації (`Support`, `Privacy Policy`, `Terms of Use`) і футер у `legalContent.en` (`src/constants/legal.ts`); `npm run legal:build`, перевірити `legal/privacy.html` у браузері (quickstart §2): англійською без українських фрагментів, крім власних назв (SC-002), навігація на англійські сторінки; `?embed=1&theme=dark` — режим застосунку. Закомітити `legal.ts` і `legal/`

**Checkpoint**: англійська політика готова до показу рецензенту

---

## Phase 4: User Story 2 — Англійські умови використання й підтримка (Priority: P1)

**Goal**: умови й сторінка підтримки англійською за кореневими адресами

**Independent Test**: `http://localhost:8090/terms.html` і `http://localhost:8090/` — англійською; посилання між сторінками ведуть на англійські версії

- [X] T010 [US2] Перекласти `legalContent.en.terms` у `src/constants/legal.ts`: `title: 'Terms of Use'`, `badge: \`Effective: ${…en.updated}\``, intro і всі 12 розділів зі збереженням кількості пунктів; посилання на Apple EULA без змін; правила власних назв — як у T008. `descriptions.terms` англійською
- [X] T011 [US2] Перекласти `legalContent.en.support` у `src/constants/legal.ts`: `title: 'Support'`, intro, "Contact us" + email і "We reply in Ukrainian or English", "How to delete your account" (вкладка "Profile (Профіль)" → "Delete Account (Видалити акаунт)" — те саме правило назв, що й у T008), `documentsTitle: 'Documents'`; `descriptions.support` англійською
- [X] T012 [US2] `npm run legal:build`, перевірити `legal/terms.html`, `legal/index.html` і всі посилання між трьома англійськими сторінками (quickstart §2); закомітити `legal.ts` і `legal/`

**Checkpoint**: усі 3 англійські сторінки готові

---

## Phase 5: User Story 3 — Перемкнути мову сторінки (Priority: P2)

**Goal**: на кожній з 6 сторінок перемикач на ту саму сторінку іншою мовою; у режимі застосунку його не видно

**Independent Test**: на кожній сторінці натиснути перемикач → та сама сторінка іншою мовою; `?embed=1` — перемикача немає

- [X] T013 [US3] У `scripts/build-legal-pages.mts` додати перемикач у `header` (research R6, contracts/site.md «Посилання»): на англійській сторінці — поточна "English" текстом і посилання «Українська» на `uk/{файл}`; на українській — «Українська» текстом і "English" на `../{файл}`; для підтримки `{файл}` = `index.html`. Підписи — `legalContent[*].languageName`. Стиль у `STYLE`: дрібний текст у шапці, колір як `.app`, посилання підкреслене; жодного JS і перенаправлень (FR-005a). Окреме правило для embed не потрібне — `header` уже прихований
- [X] T014 [US3] `npm run legal:build`; перевірити перемикач на всіх 6 сторінках і `/uk` без косої риски на локальному сервері, `privacy.html?embed=1&theme=light` і `uk/privacy.html?embed=1&theme=light` без перемикача (quickstart §2); закомітити `scripts/` і `legal/`

**Checkpoint**: сайт повністю двомовний

---

## Phase 6: User Story 4 — Документи в застосунку мовою пристрою (Priority: P2)

**Goal**: застосунок відкриває `/uk/…` на українському пристрої й корінь на будь-якому іншому; інтерфейс екрана український

**Independent Test**: запуск з `-AppleLanguages "(uk)"` — український текст і `GET /uk/privacy.html` у журналі сервера; з `"(en)"` — англійський текст і `GET /privacy.html`; навбар «Політика конфіденційності» в обох випадках

- [X] T015 [P] [US4] Створити `src/views/legal/use-legal-language.ts` за [contracts/app-language.md](contracts/app-language.md): `useLegalLanguage(): LegalLanguage` — `useState(() => getLocales()[0]?.languageCode === 'uk' ? 'uk' : 'en')[0]` з `expo-localization` (обчислення один раз на монтування; порожній список чи `null` → `'en'`). Експортувати з `src/views/legal/index.ts`, якщо там є публічні експорти модуля
- [X] T016 [US4] У `src/views/legal/legal-web-document.tsx` замінити тимчасове `legalPageUrl(page, 'uk')` на `const language = useLegalLanguage(); const url = legalPageUrl(page, language)`; той самий `url` — у `buildEmbedUrl`, порівнянні в `onShouldStartLoadWithRequest` (через `stripQuery`) і web-гілці `openBrowserAsync`; «Спробувати ще» лишається на тій самій мові. `title` — з `legalPages[page].title` (українською), тексти помилки не змінювати; testID не змінювати
- [X] T017 [US4] Оновити `docs/patterns/web-documents.md` (мова документа — `useLegalLanguage`, `uk` → `/uk/…`, інше → корінь, інтерфейс екрана український; потрібна збірка з `expo-localization`; перевірка мовою запуску `-AppleLanguages`) і рядок «Юридичні документи й сторінки» в `docs/patterns/README.md` (дві мови, `legal/uk/`) — патерн змінюється, тож документація йде в одному коміті з кодом (конституція, «Процес»)
- [X] T018 [US4] Перевірити на iOS Simulator з локальними сторінками (quickstart §3): мова запуску `uk` і `en` для «Профіль → Політика», «Профіль → Умови» й посилань на екрані входу (після виходу з акаунта); журнал `python3 -m http.server` показує відповідні шляхи; без сервера — українська помилка й «Спробувати ще» для обох мов; скріншот англійського документа під українським навбаром. Повторити два перші пункти на Android-емуляторі зі зміненою мовою системи. Закомітити `src/views/legal/`, `docs/patterns/web-documents.md` і `docs/patterns/README.md` одним комітом
  - Зроблено: iOS Simulator, профіль → політика й умови, мова запуску `uk` і `en` (`legal.flow` 17/17 обидва рази, скріншоти). **Не перевірено**: екран входу (потрібен вихід і повторний вхід через Apple/Google), стан без мережі (сервер сторінок на 8090 належить іншій сесії) і Android (емулятор зайнятий `expo run:android` іншої сесії). Компонент і стани ті самі, що в 015, змінилась лише адреса

**Checkpoint**: усі історії працюють

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T019 [P] Оновити `docs/legal-pages.md`: таблиця 6 адрес (англійська в корені, українська в `uk/`), обидві мови в `legalContent` у `src/constants/legal.ts`, порядок оновлення («змінити обидві мови й `updated` обох — генератор перевіряє лише структуру, дати звіряти вручну; `npm run legal:build` відмовить, якщо структура розійдеться»), правило назв кнопок застосунку в англійському тексті ("Profile (Профіль)"), перемикач без автоперенаправлення, App Store Connect: Privacy Policy URL і Support URL — кореневі (англійські) адреси
- [X] T020 [P] У `.claude/skills/ui-check/flows/legal.flow` дописати в коментар заголовка, що сценарій однаковий для мов запуску `uk` і `en`, а мову тексту підтверджує журнал сервера сторінок або скріншот; прогнати `legal.flow` з локальними сторінками двічі — з мовою запуску `uk` і `en` (quickstart §3)
- [X] T021 `npx expo lint` і `npx tsc --noEmit` без помилок перед публікацією; закомітити T019–T020
- [ ] T022 Опублікувати (FR-009, research R10): запушити `feature/legal` і створити PR у `main` — **лише після підтвердження користувача в чаті**; після злиття дочекатися workflow **Legal pages** і перевірити 7 адрес командою з quickstart §4 (`200` для всіх), відкрити корінь і `/uk/` у браузері без входу. Тоді повторити перевірку застосунку зі звичайним Metro (без `EXPO_PUBLIC_LEGAL_BASE_URL`)
- [ ] T023 У `specs/016-legal-pages-english/spec.md` поставити **Status**: Implemented і коротко підсумувати українською, що змінилось; закомітити
- [ ] T024 Фінально запустити `npx expo lint` і `npx tsc --noEmit` і виправити помилки (принцип VI — остання задача)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001–T002)** — потрібен лише для US4; Phase 2–5 можна робити паралельно зі збіркою
- **Foundational (T003–T007)** — блокує всі історії
- **US1 (T008–T009)**, **US2 (T010–T012)** — після Phase 2; T009 додає спільні англійські підписи навігації, тож T012 перевіряти після T009
- **US3 (T013–T014)** — після Phase 2; повноцінно перевіряється після US1–US2 (інакше «English» веде на сторінки з українським текстом)
- **US4 (T015–T018)** — після Phase 2 і Setup; перевірка англійської гілки — після US1/US2; T017 (документація патерну) комітиться разом з T018
- **Polish (T019–T024)** — після всіх історій; T022 — після T021; T024 — останнім

### User Story Dependencies

- US1, US2, US3, US4 незалежні за файлами, крім спільного `src/constants/legal.ts` (US1, US2) і `scripts/build-legal-pages.mts` (Phase 2, US3)

### Parallel Opportunities

- T001–T002 (збірка) паралельно з T003–T014
- T010 і T011 — один файл (`legal.ts`), тож послідовно
- T015 паралельно з US1–US3
- T019 і T020 — різні файли

## Parallel Example: User Story 4

```text
T015 src/views/legal/use-legal-language.ts   ← паралельно з T008/T010/T013
T016 src/views/legal/legal-web-document.tsx  ← після T015
```

## Implementation Strategy

### MVP (US1)

Phase 2 + US1 → англійська політика за `…/privacy.html` (головний документ для App Store), українська в `uk/`. Без US4 застосунок усім показує українську (тимчасове `'uk'` з T004) — нічого не ламається.

### Incremental Delivery

1. Phase 2 → 6 сторінок, українська в `uk/`
2. US1 → англійська політика
3. US2 → усі англійські сторінки
4. US3 → перемикач
5. US4 → застосунок за мовою пристрою (нова збірка)
6. Polish → документація, lint/typecheck, публікація (з підтвердженням), Status: Implemented, фінальні lint/typecheck

---

## Phase 8: Convergence

- [X] T025 Перевірити документи з екрана входу мовою пристрою: вийти з акаунта (вхід назад — через Apple/Google, лише користувачем), на екрані входу відкрити «умови» й «політику приватності» з мовою запуску `uk` і `en` (`-AppleLanguages`) — `signIn.terms.screen` / `signIn.privacy.screen` показують `/uk/…` і англійську з кореня відповідно, навбар і «Назад» українською, «Назад» повертає на екран входу без зміни стану входу per US4/AC1–AC3, FR-006a (partial)
  - Зроблено на iOS Simulator після виходу з акаунта (за згодою користувача; увійти назад — користувачу): новий `.claude/skills/ui-check/flows/legal-signin.flow` 20/20 з мовою запуску `uk` і `en` — `GET /uk/terms.html`, `/uk/privacy.html` і `/terms.html`, `/privacy.html` відповідно, навбар українською, «Назад» повертає на екран входу, кнопки входу на місці
- [X] T026 Перевірити стан помилки для обох мов: власний сервер сторінок на вільному порту (наприклад `python3 -m http.server 8091 -d legal --bind 127.0.0.1`) і окремий Metro з `EXPO_PUBLIC_LEGAL_BASE_URL=http://localhost:8091` на вільному порту; відкрити документ з мовою запуску `uk` і `en`, зупинити сервер — «Не вдалося завантажити документ» і «Спробувати ще» українською, повтор вантажить ту саму мовну версію (журнал сервера) per US4/AC3, contracts/app-language.md «Спробувати ще» (partial)
  - Зроблено на iOS Simulator (сервер 8091, Metro 8083): без сервера — «Не вдалося завантажити документ» і «Спробувати ще» українською для мови запуску `uk` і `en`; після запуску сервера повтор вантажить `GET /uk/privacy.html…` і `GET /privacy.html…` відповідно
- [X] T027 Перевірити на Android-емуляторі (коли він вільний): мова системи українська → `GET /uk/privacy.html…`, англійська → `GET /privacy.html…` (адреса сервера `http://10.0.2.2:<порт>`), текст відповідає мові, тема й верстка як на iOS per FR-006a, SC-005, quickstart §3 (partial)
  - Зроблено на емуляторі Pixel_9_Pro (Android 16, API 37), Metro 8083 і сервер 8091 через `adb reverse`. Емулятор без root, тож мову задано per-app locale (`cmd locale set-app-locales … uk-UA` / `en-US`) — `expo-localization` читає `LocaleListCompat.getDefault()`, мову процесу, тож результат той самий, що й від мови системи. `uk` → `GET /uk/privacy.html…`, `en` → `GET /privacy.html…`, текст відповідає мові, навбар український, темна тема. **Знайдено й виправлено падіння з 015**: на Android застосунок падав при відкритті будь-якого документа (assertion `value.isObject()` у розборі `dataDetectorTypes`, signal 6) — рядок `'none'` замінено масивом `['none']` у `src/views/legal/legal-web-document.tsx`, патерн оновлено; iOS `legal.flow` 17/17 після виправлення
  - 2026-12-02, повторна перевірка після крашу в користувача: у dropbox емулятора три краші від 2026-12-01 13:42 — той самий `dataDetectorTypes` (до виправлення). Окремо знайдено другий шлях: старий Android-бінарник без `expo-localization` + новий JS → `Cannot find native module 'ExpoLocalization'` під час завантаження маршрутів. `useLegalLanguage` тепер підключає модуль ліниво з запасною мовою `en`; на старому APK документ відкривається англійською без крашу. Нова збірка: профіль → політика й умови для `uk-UA` і `en-US` (`/uk/…` і корінь), стан без сервера — без крашів
- [X] T028 Задокументувати config plugin `expo-localization` в `app.json`, який додав `npx expo install`, хоча план казав його не додавати: без опцій він на iOS нічого не змінює, на Android ставить `android:supportsRtl="true"` (у маніфесті вже `true`) — лишити й дописати рядок у `docs/patterns/web-documents.md` (розділ «Мова документа»), або прибрати з `app.json` і переконатися, що `npx expo prebuild --no-install` не дає diff у `ios/`/`android/` per plan: Constitution Check III, T001 (contradicts)

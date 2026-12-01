# Implementation Plan: Англійські версії юридичних сторінок

**Branch**: `feature/legal` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/016-legal-pages-english/spec.md`

## Summary

Сайт стає двомовним: генератор `scripts/build-legal-pages.mts` пише англійські сторінки (підтримка, політика, умови) у корінь `legal/` і українські в `legal/uk/`, з `lang`, `hreflang`, перемикачем мови в шапці (у режимі застосунку прихований разом із шапкою) і без автоперенаправлення. Тексти обох мов — в одному джерелі `src/constants/legal.ts`; генератор відмовляється писати файли, якщо структура документів двох мов розходиться. Екран документа в застосунку (`LegalWebDocument`) бере мову пристрою з `expo-localization`: `uk` → `/uk/…`, інше → корінь; навбар і повідомлення про помилку лишаються українськими. Після перевірки гілка вливається в `main`, workflow публікує сайт, живі адреси перевіряються. Деталі — [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript (strict), React 19 / React Native 0.88, Expo SDK 58 (`expo@^58.0.14`); генератор — Node 23.6+ (TS без збірки)

**Primary Dependencies**: **нове** `expo-localization` (~58.0.5, `npx expo install expo-localization`); наявні `react-native-webview` 14.0.1, `expo-web-browser`, Expo Router

**Storage**: немає; вибір мови не зберігається — щоразу з налаштувань пристрою

**Testing**: тестового раннера немає; перевірка структури мов у генераторі (R4), `ui-check` `legal.flow` у iOS Simulator з мовою запуску `en`/`uk` (R9), `curl` по живих адресах після деплою (R10)

**Target Platform**: iOS і Android; web — екран документа відкриває сторінку мовою браузера в новій вкладці (як і раніше, без embed). Сайт — GitHub Pages

**Project Type**: mobile-app + статичний сайт, що генерується з репозиторію

**Performance Goals**: без змін відносно 015 — документ ≤ 3 с; сторінки без зовнішніх ресурсів (~7–9 КБ)

**Constraints**: кожна адреса — одна мова (FR-005a); відносні посилання (працюють на Pages і локально); режим embed для обох мов; HTML вручну не редагується

**Scale/Scope**: 3 документи × 2 мови = 6 сторінок; 1 нова залежність; правки в `legal.ts`, генераторі, `LegalWebDocument` і новий хук; без нових маршрутів

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Перевірка | Статус |
|---|---|---|
| I. Expo за документацією версії | `expo-localization` звірено з `docs.expo.dev/versions/v58.0.0/sdk/localization/` (`getLocales()`, порядок за налаштуваннями користувача, `languageCode`; на iOS не змінюється під час роботи). Встановлення лише `npx expo install expo-localization`. Модуль Expo обрано замість `Intl`/`NativeModules` (R1). | ✅ |
| II. Expo Router і `src/` | Нових маршрутів немає; хук — `src/views/legal/use-legal-language.ts`, адреси — `src/constants/legal.ts`. | ✅ |
| III. CNG | `ios/`/`android/` не чіпаємо, config plugin не додаємо. **Потрібна нова development build** (`expo-localization` — нативний модуль, у поточній збірці його немає). Застосунок не випущено; новий бінарник для сторів і так потрібен через 015. | ✅ (з приміткою) |
| IV. Дизайн і патерни | Артборди «18 · Політика конфіденційності» і «19 · Умови використання» не змінюються: навбар, картка й стани ті самі, змінюється лише мова тексту сторінки. Оновити `docs/patterns/web-documents.md` (вибір мови, адреси `/uk/`, перевірка мовою запуску), `docs/legal-pages.md` (дві мови, таблиця адрес, оновлення обох мов, App Store Connect) і рядок у `docs/patterns/README.md`. | ✅ |
| V. Українська мова | Інтерфейс застосунку український, зокрема на екрані з англійським документом (clarify). Англійська — лише зміст сайту. Артефакти українською. | ✅ |
| VI. Lint і typecheck | Остання задача — `npx expo lint` і `npx tsc --noEmit`. | ✅ |

Порушень немає — Complexity Tracking не заповнюється.

**Після Phase 1**: контракти ([contracts/site.md](contracts/site.md), [contracts/app-language.md](contracts/app-language.md)) зберігають контракт embed з 015 без змін для обох мов; кореневі адреси лишаються робочими (тепер англійські); єдина нова залежність — `expo-localization`. ✅

## Project Structure

### Documentation (this feature)

```text
specs/016-legal-pages-english/
├── spec.md
├── plan.md              # цей файл
├── research.md          # R1–R10
├── data-model.md        # LegalLanguage, LegalSiteContent, мовна версія сторінки
├── quickstart.md        # генерація, локальна перевірка обох мов, застосунок, деплой
├── contracts/
│   ├── site.md          # адреси, lang/hreflang, перемикач, embed, перевірка структури
│   └── app-language.md  # вибір мови й адреси в застосунку
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/constants/legal.ts                      # LegalLanguage, legalContent { uk, en }, LEGAL_SITE_URL, legalPageUrl()
scripts/build-legal-pages.mts               # генерація 6 сторінок, lang/hreflang, перемикач, перевірка структури
legal/                                      # згенеровано: index/privacy/terms.html (en) + uk/… (uk), .nojekyll
src/views/legal/use-legal-language.ts       # нове: getLocales()[0].languageCode === 'uk' ? 'uk' : 'en'
src/views/legal/legal-web-document.tsx      # адреса з legalPageUrl(page, language)
src/views/legal/index.ts                    # експорт хука, якщо потрібен ззовні
package.json                                # + expo-localization (через npx expo install)
docs/legal-pages.md                         # дві мови, адреси, порядок оновлення, App Store Connect
docs/patterns/web-documents.md              # мова документа, адреси /uk/, перевірка
docs/patterns/README.md                     # рядок «Юридичні документи» — дві мови
.claude/skills/ui-check/flows/legal.flow    # примітка про мову запуску (en/uk)
```

Без змін: маршрути `src/app/(tabs)/profile/{privacy,terms}.tsx`, `src/app/(auth)/{privacy,terms}.tsx`, `LegalNotice`, `.github/workflows/legal-pages.yml` (публікує всю теку `legal/`, включно з `uk/`).

**Structure Decision**: Наявна структура Expo-застосунку; сайт — статичний вивід генератора в `legal/`, публікується тим самим workflow.

## Complexity Tracking

Порушень конституції немає.

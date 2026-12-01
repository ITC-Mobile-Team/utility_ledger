# Data Model: Англійські версії юридичних сторінок

Усе — статичні константи в `src/constants/legal.ts`; збереження даних немає.

## LegalLanguage

`'uk' | 'en'`. `en` — мова кореня сайту й `x-default`; `uk` — підкаталог `uk/`.

## LegalSection / LegalDocumentContent

Без змін з 015: `LegalSection { title; body?; items? }`, `LegalDocumentContent { title; badge; intro; sections }`.

## LegalSupportContent (нове — текст переїжджає зі скрипта)

| Поле | Опис |
|---|---|
| `title` | «Підтримка» / "Support" |
| `intro` | що робить застосунок |
| `contactTitle`, `contactBody` | «Звʼязатися з нами» + текст з email |
| `deleteTitle`, `deleteBody` | «Як видалити акаунт» + інструкція |
| `documentsTitle` | «Документи» / "Documents" |

## LegalSiteContent (одна мова)

| Поле | Опис |
|---|---|
| `language` | `LegalLanguage` |
| `languageName` | назва мови її ж мовою для перемикача: «Українська» / "English" |
| `updated` | дата редакції: `'1 грудня 2026 року'` / `'December 1, 2026'` |
| `privacy`, `terms` | `LegalDocumentContent` |
| `support` | `LegalSupportContent` |
| `descriptions` | `{ support; privacy; terms }` — `<meta description>` |

`legalContent: Record<LegalLanguage, LegalSiteContent>`.

**Правила валідації** (перевіряє генератор, R4): для `privacy` і `terms` дві мови мають однакову кількість `sections`; для кожного розділу з тим самим індексом — однакова наявність `body` і однакова довжина `items`. Розбіжність → помилка з назвою документа й номером розділу, файли не пишуться.

## Адреси

| Константа / функція | Значення |
|---|---|
| `LEGAL_SITE_URL` | `https://itc-mobile-team.github.io/utility_ledger` — опублікована адреса для `hreflang` |
| `LEGAL_BASE_URL` | `EXPO_PUBLIC_LEGAL_BASE_URL` або `LEGAL_SITE_URL` (як у 015) |
| `legalPageUrl(page, language)` | `en` → `${LEGAL_BASE_URL}/${page}.html`; `uk` → `${LEGAL_BASE_URL}/uk/${page}.html` |
| `legalPages[page].title` | українська назва для навбару (без змін) |

`PRIVACY_URL` / `TERMS_URL` прибираються (замінені `legalPageUrl`), якщо інших використань немає.

## Мовна версія сторінки (вивід генератора)

| Сторінка | `en` | `uk` | Embed |
|---|---|---|---|
| support | `legal/index.html` | `legal/uk/index.html` | ні |
| privacy | `legal/privacy.html` | `legal/uk/privacy.html` | так |
| terms | `legal/terms.html` | `legal/uk/terms.html` | так |

Кожна сторінка знає адресу свого відповідника іншою мовою (перемикач і `hreflang`).

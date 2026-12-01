# Contract: двомовний сайт

## Адреси

База — `https://itc-mobile-team.github.io/utility_ledger`.

| Сторінка | English | Українська |
|---|---|---|
| Підтримка | `/` | `/uk/` (і `/uk` → перенаправлення сервером на `/uk/`) |
| Політика | `/privacy.html` | `/uk/privacy.html` |
| Умови | `/terms.html` | `/uk/terms.html` |

Кожна адреса завжди віддає ту саму мову. Жодного перенаправлення за мовою браузера, cookie чи `localStorage` (FR-005a).

## `<head>`

- `<html lang="en">` або `<html lang="uk">`.
- `<title>{назва сторінки} — Utility Ledger</title>`, `<meta name="description">` — мовою сторінки.
- `<link rel="alternate" hreflang="en" href="{LEGAL_SITE_URL}/{файл}">`, `hreflang="uk"` → `{LEGAL_SITE_URL}/uk/{файл}`, `hreflang="x-default"` → англійська. Для підтримки `{файл}` — порожньо (корінь каталогу).

## Посилання

- Навігація й список «Documents» / «Документи» — відносні, у межах своєї мови (`index.html`, `privacy.html`, `terms.html`).
- Перемикач у `header`: на англійській сторінці — посилання «Українська» на `uk/{файл}`; на українській — "English" на `../{файл}`. Поточна мова показана текстом без посилання. Для підтримки `{файл}` — `index.html`.

## Режим embed

Без змін з `specs/015-legal-web-pages/contracts/embed-page.md`, однаково для обох мов: `?embed=1&theme=light|dark`, повідомлення висоти, приховані `header` (разом із перемикачем), `nav`, `footer`. Сторінка підтримки embed не має.

## Перевірка структури

`npm run legal:build` завершується кодом ≠ 0 і не змінює `legal/`, якщо `privacy` або `terms` двох мов розходяться за кількістю розділів, наявністю `body` чи кількістю `items` у розділі. Повідомлення: документ, номер розділу, що саме не збігається.

## Вміст

- Структура, контакти, дата й зміст однакові; власні назви не перекладаються (research R7).
- Англійська дата — `December 1, 2026`; бейджі "Updated: …" / "Effective: …".

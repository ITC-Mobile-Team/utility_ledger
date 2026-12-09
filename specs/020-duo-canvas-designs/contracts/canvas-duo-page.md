# Contract: сторінка «iPhone Duo» в канвасі

Що саме зʼявляється в канвасі (`docs/design.md`) — для задач і для перевірки. Розміри й рішення — [research.md](../research.md).

## canvas.json

- `pages` += `{"id":"duo","name":"iPhone Duo"}` (наявні `light`, `ds` без змін).
- Кожен новий артборд: запис у `boards` з `"page":"duo"`, `"is_interactive":true`, `title`, `x`, `y`, `w`, `h`; шлях — у кінці `order`.
- Нові нотатки — з `"page":"duo"`, id з префіксом `duo`.
- Жоден наявний ключ `boards`, `notes`, `order`, `pages`, `title`, `launch` не змінюється (SC-004).

## Файли

| Файл | Призначення |
| --- | --- |
| `project/duo.css` | Стилі Duo: `.duo` (корінь артборда), ~~`.duo-rail` (бічні вкладки 72 pt)~~ — замінено на `.duo-col` / `.duo-tabs` (фіча 021), `.pane`, `.pane-left`, `.pane-right`, `.pane-hint` (підказка «Виберіть …»), `.fold` / `.fold-h` (пунктир згину), `.split-other` (заглушка «інший застосунок»), `.status-gap` (32 pt), `.home-gap` (20 pt) |
| `project/DuoL_<Стем>.dc.html` | Ландшафт, 890 × 626 |
| `project/DuoP_<Стем>.dc.html` | Портрет, 626 × 890 |
| `project/DuoS_<Стем>.dc.html` | Split View, 890 × 626: застосунок ліворуч 445 × 626, праворуч `.split-other` |

Кожен артборд: `<head>` як у телефонних (`./support.js`, `./ui.css`) + `./duo.css`; у `<helmet>` — той самий Google Fonts `<link>` (Onest, JetBrains Mono); `data-props`: `dark` (як у телефонних, типово `false`), `showFold` (типово `true`), `$preview` = розмір артборда. Тексти — з відповідних телефонних артбордів, українською.

## Назви артбордів

`<номер(и)> · <назва телефонного екрана> — Duo <стан>`, де стан — `ландшафт` / `портрет` / `Split View`. Для двох панелей — обидва номери: `05 + 08 · Обʼєкти й місяці — Duo ландшафт`. Номер = номер телефонного артборда (SC-003).

## Розкладка сторінки

Крок колонки = `w + 80`, крок ряду = `h + 120`; кожен флоу — окремий ряд, артборди в ряді — у порядку таблиць нижче.

| Секція | Нотатка-заголовок (`title1`) | Перший ряд `y` | `w × h` | Рядів |
| --- | --- | --- | --- | --- |
| Правила й закритий стан | — | 0 | стікери | — |
| Відкритий — ландшафт | `duoLand` «Відкритий — ландшафт», y = 700 | 1000 | 890 × 626 | 9 |
| Відкритий — портрет | `duoPort` «Відкритий — портрет», y = 8000 | 8300 | 626 × 890 | 10 |
| Split View | `duoSplit` «Split View», y = 18700 | 19000 | 890 × 626 | 1 |

Стікери: `duoRules` (x 0, y 0, w 640) — правила компонування з FR-010; `duoClosed` (x 720, y 0, w 560) — закритий стан: використовуються телефонні артборди сторінки «Світла тема», зовнішній екран 466 × 678 pt.

## Інвентар: ландшафт (52)

Ліва | права панель. «Підказка» — `.pane-hint`. Аркуш/діалог — над панеллю, якій належить (FR-011).

| Ряд | Стем | Ліва | Права |
| --- | --- | --- | --- |
| Обʼєкти | `Properties` | 05 | 08 вибраної адреси |
| | `PropertiesNoSelection` | 05 | підказка «Виберіть адресу» |
| | `PropertiesEmpty` | заголовок + «Додати адресу» | 05a порожній стан |
| | `PropertiesLoading` | 05s | 05s (скелетон) |
| | `PropertiesOffline` | заголовок | 05o немає інтернету |
| | `Archive` | 05c | 08a архівований обʼєкт |
| | `ArchiveEmpty` | заголовок архіву | 05d порожній |
| | `AddProperty` | 05 | 06 |
| | `AddPropertyCity` | 05 | 06 + аркуш 06a над правою |
| | `AddressAdded` | 05 | 07 |
| Обʼєкт і місяць | `PropertyMonth` | 08 | 09 |
| | `PropertyEmpty` | заголовок адреси | 08e порожній |
| | `PropertyMonthEmpty` | 08 | 09e |
| | `PropertyMonthDays` | 08 | 09 + аркуш 09d |
| | `PropertyMonthPicker` | 08 | 09 + пікер 09i |
| | `PropertyMonthSwipe` | 08 | 09f |
| | `PropertyMonthResetConfirm` | 08 | 09 + діалог 09g |
| | `PropertyMonthResetDone` | 08 | 09h |
| Показник і сума | `MonthAddReading` | 09 | 10 |
| | `MonthReadingTyping` | 09 | 10c |
| | `MonthReadingError` | 09 | 10d |
| | `MonthEditReading` | 09 | 10a |
| | `BillAmount` | 09 | 10e |
| Розрахунок | `MonthCalculation` | 09 | 11 |
| | `MonthCalculationEmpty` | 09 | 11e |
| | `MonthCalculationOpen` | 09 | 11b |
| Послуги обʼєкта | `PropertyMeters` | 08 | 12 |
| | `PropertyMetersEmpty` | 08 | 12e |
| | `PropertyMetersSwipe` | 08 | 12c |
| | `PropertyAddMeter` | 12 | 13 |
| | `EmojiPicker` | 12 | 13 + аркуш 13a |
| Аналітика | `Analytics` | 14 | 15 |
| | `AnalyticsEmpty` | заголовок | 14e |
| | `AnalyticsLoading` | 14s | 14s (скелетон) |
| | `AnalyticsPickerStart` | 14 + пікер 14b | 15 |
| | `AnalyticsAddressSheet` | 14 + аркуш 14d | 15 |
| Світло | `Outage` | 20 | 21b |
| | `OutageEmpty` | 20e | 21a |
| | `OutageLoading` | 20l | 21b |
| | `OutageTomorrow` | 20b | 21b |
| | `OutageCityMissing` | 20c | 21b |
| Профіль | `MoreTheme` | 16 | 16d |
| | `MoreLanguage` | 16 | 16h |
| | `MoreEditName` | 16 | 17 |
| | `MoreNoSelection` | 16 | підказка «Виберіть налаштування» |
| | `MoreLoading` | 16s | підказка |
| | `MoreSignOut` | 16 + діалог 16c | підказка |
| | `MoreDelete` | 16 + діалог 16b | підказка |
| Одноколонкові | `Auth` | заголовок і опис 02 | кнопки входу 02 |
| | `AuthError` | заголовок 04 | помилка й кнопки 04 |
| | `Onboarding` | ілюстрація 20 | текст і кнопки 20 |
| | `Privacy` | заголовок і зміст 18 | текст 18 |

## Інвентар: портрет (56)

Один артборд на кожен стан FR-007; стем = стем телефонного артборда; ряди — флоу FR-007.

| Ряд | Стеми |
| --- | --- |
| Обʼєкти | `Properties`, `PropertiesEmpty`, `PropertiesLoading`, `PropertiesOffline`, `Archive`, `ArchiveEmpty`, `AddProperty`, `AddPropertyCity`, `AddressAdded` |
| Обʼєкт | `Property`, `PropertyEmpty`, `PropertyArchived` |
| Місяць | `PropertyMonth`, `PropertyMonthEmpty`, `PropertyMonthDays`, `PropertyMonthPicker`, `PropertyMonthSwipe`, `PropertyMonthResetConfirm`, `PropertyMonthResetDone` |
| Показник і сума | `MonthAddReading`, `MonthReadingTyping`, `MonthReadingError`, `MonthEditReading`, `BillAmount` |
| Розрахунок | `MonthCalculation`, `MonthCalculationEmpty`, `MonthCalculationOpen` |
| Послуги обʼєкта | `PropertyMeters`, `PropertyMetersEmpty`, `PropertyMetersSwipe`, `PropertyAddMeter`, `EmojiPicker` |
| Аналітика | `Analytics`, `AnalyticsEmpty`, `AnalyticsLoading`, `AnalyticsPickerStart`, `AnalyticsAddressSheet`, `AnalyticsDetail` |
| Світло | `Outage`, `OutageEmpty`, `OutageLoading`, `OutageTomorrow`, `OutageCityMissing`, `OutageSettingsEmpty`, `OutageSettings` |
| Профіль | `More`, `MoreLoading`, `MoreSignOut`, `MoreDelete`, `EditName`, `Theme`, `Language` |
| Одноколонкові | `Auth`, `AuthError`, `Onboarding`, `Privacy` |

## Інвентар: Split View (10)

Один ряд, головний екран кожного флоу (FR-013): `Properties`, `Property`, `PropertyMonth`, `MonthAddReading`, `MonthCalculation`, `PropertyMeters`, `Analytics`, `Outage`, `More`, `Auth`.

**Портрет**: бічна панель 72 pt ліворуч, вміст на решті ширини (554 pt); на y = 445 ± 16 — лише проміжок між картками, рядками чи секціями; діалоги — у верхній половині.
**Split View**: застосунок 445 pt завширшки з телефонним компонуванням і нижнім `.tabbar`; права половина — `.split-other` (нейтральна заглушка без тексту, крім підпису «Інший застосунок»).

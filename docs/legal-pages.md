# Політика конфіденційності, умови використання й підтримка

App Store Connect вимагає публічні URL політики конфіденційності й підтримки. Сторінки публікуються з цього репозиторію через GitHub Pages двома мовами: англійська — у корені сайту, українська — у `/uk/`.

| Сторінка                  | Мова       | Файл                    | URL                                                              |
| ------------------------- | ---------- | ----------------------- | ---------------------------------------------------------------- |
| Підтримка                 | English    | `legal/index.html`      | https://itc-mobile-team.github.io/utility_ledger/                |
| Політика конфіденційності | English    | `legal/privacy.html`    | https://itc-mobile-team.github.io/utility_ledger/privacy.html    |
| Умови використання        | English    | `legal/terms.html`      | https://itc-mobile-team.github.io/utility_ledger/terms.html      |
| Підтримка                 | Українська | `legal/uk/index.html`   | https://itc-mobile-team.github.io/utility_ledger/uk/             |
| Політика конфіденційності | Українська | `legal/uk/privacy.html` | https://itc-mobile-team.github.io/utility_ledger/uk/privacy.html |
| Умови використання        | Українська | `legal/uk/terms.html`   | https://itc-mobile-team.github.io/utility_ledger/uk/terms.html   |

Кожна адреса завжди показує одну мову: автоперенаправлення за мовою браузера немає. У шапці кожної сторінки — перемикач «English / Українська» на ту саму сторінку іншою мовою.

## Одне джерело тексту

Тексти обох мов лежать у `src/constants/legal.ts` (`legalContent.uk` і `legalContent.en`: політика, умови, сторінка підтримки, підписи й описи): з нього генеруються всі HTML. Застосунок тексту сам не малює — екрани «Профіль → Документи» й посилання на екрані входу показують опубліковані сторінки мовою пристрою (див. «Режим embed» нижче і [patterns/web-documents.md](patterns/web-documents.md)). HTML вручну не редагуємо.

1. Змінити текст **в обох мовах** у `src/constants/legal.ts` і дату редакції обох (`UK_UPDATED`, `EN_UPDATED`).
2. `npm run legal:build` — перезапише `legal/*.html` і `legal/uk/*.html`. Якщо структура документів мов розійшлась (кількість розділів, наявність абзацу чи кількість пунктів у розділі), команда завершиться з помилкою й нічого не запише. Зміст і дати генератор не звіряє — їх перевіряти вручну.
3. Закомітити `legal.ts` і `legal/` одним комітом.

Переклад: власні назви (Utility Ledger, Apple, Google, Firebase, svitlo-proxy тощо) не перекладаються; назви кнопок і розділів застосунку в англійському тексті — англійською з українським оригіналом у дужках: "Profile (Профіль)", "Delete Account (Видалити акаунт)", бо інтерфейс застосунку український.

Екран документа бере адресу з `legalPageUrl(page, language)` там же: `uk` → `…/uk/<page>.html`, інше → `…/<page>.html`. Якщо адреса сайту зміниться (власний домен, інший репозиторій) — поміняти `LEGAL_SITE_URL` (від неї й `hreflang` сторінок). Для розробки адресу застосунку перекриває `EXPO_PUBLIC_LEGAL_BASE_URL` (локальна копія `legal/`), у production змінна не задана.

## Режим embed

Сторінки документів обох мов (`privacy.html`, `terms.html`, `uk/privacy.html`, `uk/terms.html`) з параметрами `?embed=1&theme=light|dark` показуються без шапки (разом із перемикачем мови), навігації й футера, з прозорим фоном і кольорами застосунку — так їх відкриває застосунок. Кольори беруться з `src/constants/colors.ts`: після зміни палітри застосунку теж запустити `npm run legal:build`. Без параметрів сторінки такі самі, як для App Store.

Сторінки з новим режимом чи зміненою версткою мають потрапити в `main` і на Pages **раніше**, ніж реліз застосунку, який на них розраховує.

Якщо в застосунку зʼявляються нові дані, сервіс чи дозвіл (аналітика, геолокація, push-сповіщення тощо), — оновити політику й анкету App Privacy в App Store Connect у тому ж релізі.

## Публікація через GitHub Pages (один раз)

Репозиторій публічний, тож Pages безкоштовні.

1. Влити гілку з `legal/` і `.github/workflows/legal-pages.yml` у `main`.
2. GitHub → репозиторій → **Settings → Pages** → **Build and deployment → Source: GitHub Actions** (потрібні права адміністратора репозиторію).
3. **Actions → Legal pages → Run workflow** (або будь-який push у `main`, що змінює `legal/`). Через 1–2 хв сторінки доступні за адресами з таблиці.
4. Перевірити, що всі шість сторінок відкриваються в браузері без входу в GitHub (і `…/uk` без косої риски).

Далі workflow сам перевикладає сторінки після кожного push у `main` зі змінами в `legal/`.

## App Store Connect

- **App Information → Privacy Policy URL** — `…/privacy.html` (англійська; українська — за перемикачем).
- **Версія → Support URL** — `…/` (англійська сторінка підтримки з контактом і видаленням акаунта).
- **License Agreement** — лишити стандартну EULA Apple: умови на неї посилаються. Посилання на `…/terms.html` можна додати в кінці опису застосунку.
- **App Privacy** (анкета «харчова етикетка») — відповідно до політики:
  - _Contact Info → Name, Email Address_: App Functionality, повʼязано з користувачем, не для трекінгу.
  - _User Content → Other User Content_ (обʼєкти, показники, суми): App Functionality, повʼязано з користувачем, не для трекінгу.
  - _Identifiers → User ID_ (ідентифікатор акаунта Firebase): App Functionality, повʼязано з користувачем, не для трекінгу.
  - Трекінгу немає, App Tracking Transparency не потрібна.

## Альтернатива — окремий репозиторій

Якщо основний репозиторій колись стане приватним (Pages для приватних репозиторіїв лише на платних планах) — створити публічний репозиторій, наприклад `utility-ledger-legal`, скопіювати туди вміст `legal/` (разом з `.nojekyll`), увімкнути **Settings → Pages → Deploy from a branch → main / (root)** і змінити `LEGAL_BASE_URL`. Підійде й будь-який інший статичний хостинг (Netlify, Cloudflare Pages, Firebase Hosting) — це звичайні HTML-файли без залежностей.

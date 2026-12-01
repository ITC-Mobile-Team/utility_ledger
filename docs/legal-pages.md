# Політика конфіденційності, умови використання й підтримка

App Store Connect вимагає публічні URL політики конфіденційності й підтримки. Сторінки публікуються з цього репозиторію через GitHub Pages.

| Сторінка                  | Файл                 | URL                                                           |
| ------------------------- | -------------------- | ------------------------------------------------------------- |
| Підтримка                 | `legal/index.html`   | https://itc-mobile-team.github.io/utility_ledger/             |
| Політика конфіденційності | `legal/privacy.html` | https://itc-mobile-team.github.io/utility_ledger/privacy.html |
| Умови використання        | `legal/terms.html`   | https://itc-mobile-team.github.io/utility_ledger/terms.html   |

## Одне джерело тексту

Тексти лежать у `src/constants/legal.ts`: з нього генеруються HTML. Застосунок тексту сам не малює — екрани «Профіль → Документи» й посилання на екрані входу показують опубліковані сторінки (див. «Режим embed» нижче і [patterns/web-documents.md](patterns/web-documents.md)). HTML вручну не редагуємо.

1. Змінити текст у `src/constants/legal.ts` і дату в `LEGAL_UPDATED`.
2. `npm run legal:build` — перезапише `legal/*.html`.
3. Закомітити обидва (`legal.ts` і `legal/`) одним комітом.

Екран документа бере адреси з `legalPages` (`PRIVACY_URL`, `TERMS_URL`) там же. Якщо адреса сайту зміниться (власний домен, інший репозиторій) — поміняти `LEGAL_BASE_URL`. Для розробки його перекриває `EXPO_PUBLIC_LEGAL_BASE_URL` (локальна копія `legal/`), у production змінна не задана.

## Режим embed

Сторінки документів (`privacy.html`, `terms.html`) з параметрами `?embed=1&theme=light|dark` показуються без шапки, навігації й футера, з прозорим фоном і кольорами застосунку — так їх відкриває застосунок. Кольори беруться з `src/constants/colors.ts`: після зміни палітри застосунку теж запустити `npm run legal:build`. Без параметрів сторінки такі самі, як для App Store.

Сторінки з новим режимом чи зміненою версткою мають потрапити в `main` і на Pages **раніше**, ніж реліз застосунку, який на них розраховує.

Якщо в застосунку зʼявляються нові дані, сервіс чи дозвіл (аналітика, геолокація, push-сповіщення тощо), — оновити політику й анкету App Privacy в App Store Connect у тому ж релізі.

## Публікація через GitHub Pages (один раз)

Репозиторій публічний, тож Pages безкоштовні.

1. Влити гілку з `legal/` і `.github/workflows/legal-pages.yml` у `main`.
2. GitHub → репозиторій → **Settings → Pages** → **Build and deployment → Source: GitHub Actions** (потрібні права адміністратора репозиторію).
3. **Actions → Legal pages → Run workflow** (або будь-який push у `main`, що змінює `legal/`). Через 1–2 хв сторінки доступні за адресами з таблиці.
4. Перевірити, що всі три сторінки відкриваються в браузері без входу в GitHub.

Далі workflow сам перевикладає сторінки після кожного push у `main` зі змінами в `legal/`.

## App Store Connect

- **App Information → Privacy Policy URL** — `…/privacy.html`.
- **Версія → Support URL** — `…/` (сторінка підтримки з контактом і видаленням акаунта).
- **License Agreement** — лишити стандартну EULA Apple: умови на неї посилаються. Посилання на `…/terms.html` можна додати в кінці опису застосунку.
- **App Privacy** (анкета «харчова етикетка») — відповідно до політики:
  - _Contact Info → Name, Email Address_: App Functionality, повʼязано з користувачем, не для трекінгу.
  - _User Content → Other User Content_ (обʼєкти, показники, суми): App Functionality, повʼязано з користувачем, не для трекінгу.
  - _Identifiers → User ID_ (ідентифікатор акаунта Firebase): App Functionality, повʼязано з користувачем, не для трекінгу.
  - Трекінгу немає, App Tracking Transparency не потрібна.

## Альтернатива — окремий репозиторій

Якщо основний репозиторій колись стане приватним (Pages для приватних репозиторіїв лише на платних планах) — створити публічний репозиторій, наприклад `utility-ledger-legal`, скопіювати туди вміст `legal/` (разом з `.nojekyll`), увімкнути **Settings → Pages → Deploy from a branch → main / (root)** і змінити `LEGAL_BASE_URL`. Підійде й будь-який інший статичний хостинг (Netlify, Cloudflare Pages, Firebase Hosting) — це звичайні HTML-файли без залежностей.

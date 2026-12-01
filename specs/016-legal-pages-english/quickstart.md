# Quickstart: перевірка двомовних сторінок

## 1. Генерація

```bash
npm run legal:build
```

Очікувано: 6 рядків виводу (`legal/index.html`, `legal/privacy.html`, `legal/terms.html`, `legal/uk/…`). Перевірка захисту: тимчасово видалити один пункт `items` в англійських `terms` → команда падає з назвою документа й номером розділу, `git status legal/` порожній; повернути пункт.

## 2. Сайт локально

```bash
python3 -m http.server 8090 -d legal --bind 127.0.0.1
```

У браузері:

- `http://localhost:8090/`, `/privacy.html`, `/terms.html` — англійською, `lang="en"`, без українських фрагментів, крім власних назв (SC-002).
- `http://localhost:8090/uk/`, `/uk/privacy.html`, `/uk/terms.html` — українською; `/uk` без косої риски відкриває підтримку.
- Перемикач на кожній із 6 сторінок веде на ту саму сторінку іншою мовою; навігація лишається в межах мови (US3, FR-004).
- Кількість розділів і пунктів у двох мовах однакова (генератор це вже гарантує; очима — дата й email).
- `/privacy.html?embed=1&theme=dark` і `/uk/privacy.html?embed=1&theme=dark` — без шапки, перемикача, навігації й футера, кольори застосунку (FR-007).

## 3. Застосунок

Потрібна нова development build з `expo-localization`:

```bash
npx expo run:ios
```

Окремий Metro з локальними сторінками (як у 015):

```bash
EXPO_PUBLIC_LEGAL_BASE_URL=http://localhost:8090 npx expo start --port 8082
```

- Мова симулятора українська (або запуск з `-AppleLanguages "(uk)"`): «Профіль → Політика конфіденційності» — український текст; журнал `http.server` показує `GET /uk/privacy.html?embed=1…`.
- Запуск з `-AppleLanguages "(en)"` (або мова симулятора English): той самий екран — англійський текст, `GET /privacy.html?embed=1…`; навбар «Політика конфіденційності», «Назад» українською (US4).
- Те саме для «Умови використання» і для посилань на екрані входу (вийти з акаунта).
- Без мережі (зупинити `http.server`) — українське повідомлення про помилку й «Спробувати ще» для обох мов.
- Сценарій: `UI_METRO=http://localhost:8082 .claude/skills/ui-check/scripts/ui run .claude/skills/ui-check/flows/legal.flow` — проходить для обох мов запуску.
- Android: змінити мову емулятора, повторити два перші пункти (адреса сервера — `http://10.0.2.2:8090`).

## 4. Публікація

Після злиття `feature/legal` у `main` і завершення workflow **Legal pages**:

```bash
for p in "" privacy.html terms.html uk/ uk/privacy.html uk/terms.html uk; do curl -s -o /dev/null -L -w "%{http_code} /$p\n" https://itc-mobile-team.github.io/utility_ledger/$p; done
```

Очікувано: `200` для всіх 7 рядків (SC-001, SC-003). Відкрити корінь і `/uk/` у браузері без входу в GitHub.

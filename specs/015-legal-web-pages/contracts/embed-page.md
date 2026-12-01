# Contract: сторінка документа в режимі embed

Між застосунком і `legal/privacy.html` / `legal/terms.html` (генерує `scripts/build-legal-pages.mts`).

## Запит

`<PRIVACY_URL|TERMS_URL>?embed=1&theme=<light|dark>`

- `embed=1` — режим застосунку. Будь-яке інше значення чи відсутність — звичайна сторінка (як зараз, з `prefers-color-scheme`).
- `theme` — `light` або `dark`; інше значення → `light`. Без `embed` ігнорується.

## Що робить сторінка в режимі embed

Синхронний скрипт у `<head>` до першого малювання ставить `<html data-embed data-theme="…">`. CSS:

- `header`, `nav`, `footer` — `display: none`;
- `main` без від'ємного відступу й без бічних полів (бічні поля дає `NavigationView`);
- `body` — прозорий фон; картка `.card` — колір `surface`, радіус 22, без тіні;
- змінні кольорів — з `src/constants/colors.ts` для `data-theme` (`surface`, `ink`, `muted`, `line`, `purpleSoft`, `purpleInk`), `color-scheme` = `data-theme`;
- iOS: базовий шрифт `-apple-system-body`, заголовки в `em` (Dynamic Type).

Застосунок може змінити тему без перезавантаження: `document.documentElement.dataset.theme = 'dark'`.

## Повідомлення висоти

Скрипт застосунку (`injectedJavaScript`) шле `window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'height', value }))`, де `value = Math.ceil(document.documentElement.scrollHeight)`, — одразу і при кожній зміні (ResizeObserver), лише коли значення змінилось.

## Навігація

| Запит | Дія застосунку |
|---|---|
| той самий шлях документа (будь-які параметри, `#якір`) | дозволити |
| `mailto:` | `Linking.openURL`, заборонити |
| інший `http(s)` (зокрема інший документ чи сторінка підтримки) | `openBrowserAsync` без параметрів embed, заборонити |
| будь-що інше (`tel:`, `sms:` тощо) | `Linking.openURL`, якщо `Linking.canOpenURL`, інакше нічого; заборонити |

## Зворотна сумісність

Без `embed=1` вигляд сторінок у браузері не змінюється (App Store, FR-003a).

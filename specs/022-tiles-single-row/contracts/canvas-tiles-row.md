# Contract: ряд кнопок на канвасі

Що саме змінюється у файлах канвасу (артефакт `b9db698d-baac-49f4-9019-27714a977072`) і що має лишитися без змін.

## Файли

| Файл | Зміна |
|------|-------|
| `project/Property.dc.html` | обидва блоки `.tiles`: один ряд, що гортається; склад кнопок за [research R3](../research.md); у `<helmet>` — правило, що ховає смугу прокрутки |
| `project/duo.css` | `clip-path` для ряду кнопок біля згину: у лівій і правій панелі ландшафту та в Split View ([research R7](../research.md)) |
| `project/DuoP_Property.dc.html`, `project/DuoP_PropertyArchived.dc.html` | перераховані правила згину в `<helmet>` |
| усі інші файли, зокрема `ui.css`, `canvas.json`, решта телефонних і Duo-артбордів | без змін |

## Розмітка ряду в `Property.dc.html`

```html
<div class="tiles tiles-row" style="flex-wrap: nowrap; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; padding: 4px 20px 24px; margin-bottom: -24px">
  <button type="button" class="tile" style="flex: 0 0 calc(50% + 20px); …">…Додати місяць</button>
  <a class="tile" href="PropertyAddMeter.dc.html" style="flex: 0 0 calc(50% + 20px)">…Додати послугу</a>
  …
</div>
```

```css
/* <helmet> Property.dc.html */
.tiles-row::-webkit-scrollbar{display:none}
```

Умови:

- у блоці немає `flex-wrap: wrap`, а в плитках немає `flex: 1 1 40%`;
- `margin-top: -40px` і `z-index` з `ui.css` не перевизначаються: ряд стоїть на краю градієнта, як і раніше;
- вигляд кнопки (`.tile`, `.tile-ic`, шрифт, тінь) не змінюється;
- наявні `href` і `onClick` (`restore`, `askArchive`, `askDelete`) збережено.

## Правила `duo.css`

```css
.land .pane-left .tiles-row,.split .pane-left .tiles-row{clip-path:inset(-24px 16px -24px -24px)}
.land .pane-right .tiles-row{clip-path:inset(-24px -24px -24px 16px)}
```

Правила фічі 021 (`margin-right` / `margin-left: 72px` для `.tiles` у панелях з колонкою) не змінюються.

## Перевірка контракту

- пошук `flex-wrap: wrap` у блоках `.tiles` по всіх `*.dc.html` канвасу дає 0 збігів;
- `Property.dc.html` містить 6 кнопок в активному стані й 2 в архівованому, у порядку з research R3;
- різниця live-файлів із базовою копією — лише файли з таблиці вище.

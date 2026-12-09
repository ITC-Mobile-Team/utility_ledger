# Contract: елементи керування на сторінці «iPhone Duo»

Що змінюється в канвасі (`docs/design.md`). Інвентар артбордів, назви, розкладка й `canvas.json` — як у [контракті фічі 020](../020-duo-canvas-designs/contracts/canvas-duo-page.md), окрім пунктів нижче.

## project/duo.css

| Клас | Призначення |
| --- | --- |
| `.duo-rail` | **видаляється** разом з правилами, що від нього залежать (`.land .pane-left{left:72px}`, `.port .pane-full{left:72px}`) |
| `.duo-col` | колонка керування: `position:absolute; top:0; bottom:0; width:72px; z-index:6`, без фону й рамки |
| `.duo-col.trailing` | `right:0` (ландшафт) |
| `.duo-col.leading` | `left:0` (Split View) |
| `.duo-col .col-btns` | кнопки зверху: стовпчик з верхом на 44 pt, проміжок 8 pt, по центру колонки |
| `.duo-tabs` | вертикальна капсула вкладок: 56 pt завширшки, знизу 26 pt, матеріал і тіні як у `.tabbar` з `ui.css` |
| `.duo-tabs .tab` | 56 × 54 pt; вигляд `.tab` / `.tab.on` (+ `green` / `purple` / `power`) з `ui.css` |
| `.land .pane-right.inset-col` | правий відступ 72 pt для вмісту імпортованого екрана (герой, аркуш, прокрутка, аркуші й діалоги) |
| `.split .pane-left.inset-col` | лівий відступ 72 pt для вмісту |
| `.duo .pane .col-moved` | приховує в панелі кнопки, що перейшли в колонку |
| `.duo.land .pane .tabbar`, `.duo.split .pane .tabbar` | `display:none` (телефонний таб-бар замінено капсулою) |
| `.duo.port .pane .tabbar` | показується (правило фічі 020 `display:none` знімається для портрета) |

`ui.css` не змінюється.

## Артборди

Для всіх 118 файлів `project/Duo{L,P,S}_<Стем>.dc.html`:

- зникає `<nav class="duo-rail">`;
- **ландшафт** з колонкою: додається `<nav class="duo-col trailing" aria-label="Керування">` з `.col-btns` (якщо є кнопки) і `<nav class="duo-tabs" aria-label="Розділи">` (якщо видно таб-бар); права панель отримує клас `inset-col`;
- **Split View**: додається `.duo-col.leading` з тим самим вмістом; ліва панель — клас `inset-col`;
- **портрет**: лише прибирається бічна панель і переміряються правила згину в `<helmet><style>`;
- `hint-size` у `dc-import` оновлюється до фактичної ширини панелі (ліва в ландшафті — 445, портрет — 626, вміст правої та Split View — 373);
- `data-props`, назви, розміри й `canvas.json`-записи артбордів не змінюються.

Кнопки колонки приховуються в панелі через CSS за `aria-label` або позицією в `.hero-row` у `<helmet><style>` артборда: телефонні файли не змінюються. Наприклад: `.duo .pane-right .hero-row > .glass-btn{display:none}`.

## canvas.json

Змінюється лише текст нотатки `duoRules`: рядок про вкладки замінюється трьома рядками (ландшафт, портрет, Split View) і рядком про видимість таб-бару, з посиланням на HIG. Інші ключі — без змін.

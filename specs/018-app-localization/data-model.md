# Data Model: Локалізація застосунку (EN, UA)

**Feature**: [spec.md](spec.md) · **Research**: [research.md](research.md)

Нових даних у Firestore немає. Усе нове — налаштування пристрою й тексти в бандлі.

## LanguagePreference (налаштування пристрою)

| Поле | Тип | Значення | Типово |
| --- | --- | --- | --- |
| `languagePreference` | `'system' \| 'uk' \| 'en'` | вибір на екрані «Мова» | `'system'` |

- Сховище: `KeyValueStorage`, ключ `languagePreference` (`src/services/preferences/language.ts`).
- `parseLanguagePreference(value: string | null)`: невідоме, пошкоджене чи відсутнє значення → `'system'`.
- Порядок варіантів на екрані: `system`, `uk`, `en` (`LANGUAGE_PREFERENCES`).
- Підписи: `system` — з поточного словника («Як у системі» / «System»); `uk` — завжди «Українська», `en` — завжди «English» (не перекладаються).
- Життєвий цикл: читається в `PreferencesProvider` до першого рендеру; пишеться при виборі; не скидається «Вийти» й «Видалити акаунт»; не синхронізується з акаунтом.

## AppLanguage (поточна мова, обчислюється)

`'uk' | 'en'`

```text
resolveLanguage(preference, deviceLanguageCode):
  preference = 'uk' | 'en'          → preference
  preference = 'system':
    deviceLanguageCode = 'uk'        → 'uk'
    deviceLanguageCode = 'en'        → 'en'
    інше / null (модуль недоступний) → 'en'
```

- `deviceLanguageCode` — `getLocales()[0]?.languageCode` (регіон ігнорується: `uk-UA` → `uk`).
- Перераховується: при читанні налаштувань (до першого кадру), при виборі на екрані «Мова», при `AppState → active` у режимі `system`.
- Переходи стану:

```text
             вибір «Українська»         вибір «English»
 system ───────────────────────► uk ◄──────────────────► en
   ▲                              │                       │
   └──────── вибір «Як у системі» ┴───────────────────────┘
 (у system мова = мова пристрою; зміна мови пристрою → перерахунок при поверненні в застосунок)
```

## Translations (тексти інтерфейсу)

- `src/i18n/uk/` — еталонний словник, по файлу на групу (`src/i18n/uk/<group>.ts`, `as const`), групи за екранами й областями: `common`, `tabs`, `onboarding`, `auth`, `objects`, `services`, `month`, `reading`, `amount`, `bill`, `analytics`, `outages`, `profile`, `account`, `editName`, `language`, `theme`, `startTab`, `legal`, `notifications`, `errors`, `format`; `src/i18n/uk/index.ts` збирає їх в `uk`. Підписи доступності живуть у групі свого екрана.
- `Translations` — тип, виведений з `uk` з розширенням літералів до `string` і функцій до їхніх сигнатур; `src/i18n/en/<group>.ts` — ті самі групи з типом `GroupTranslations<'<group>'>`, `src/i18n/en/index.ts` — `export const en: Translations = { … }`: відсутній, зайвий ключ або інша сигнатура функції — помилка `tsc`.
- Значення: рядок або функція з параметрами (`(month: MonthKey) => string`, `(count: number) => string`) — для відмінків і множини.
- Множина: `plural(language, count, forms)`; форми для `uk` — `[one, few, many]` (наявне правило `pluralize`), для `en` — `[one, other]`.
- Місяці: `months` (називний), `monthsIn` (українська — місцевий «у листопаді»; англійська — «in November») — у словнику, а не в `format.ts`.

## City (наявна, розширюється лише константа)

Збережений тип `City { name: string; region: string }` не змінюється (дані в Firestore — українською).

Константа `src/constants/cities.ts`:

| Поле | Приклад |
| --- | --- |
| `name` | `Полтава` |
| `region` | `Полтавська обл.` |
| `nameEn` (нове) | `Poltava` |
| `regionEn` (нове) | `Poltava Oblast` (Київ — `Kyiv City`) |

- `getCityLabel(city, language)` → `{ name, region }` мовою інтерфейсу: пошук у константі за `city.name`; не знайдено → збережені значення.
- `matchesCityQuery(city, query)` — збіг з `name` або `nameEn` (без урахування регістру).

## Separators (формат чисел)

| Мова | Тисячі | Дріб | Приклад суми | Приклад показника |
| --- | --- | --- | --- | --- |
| `uk` | звичайний пробіл (як зараз у форматах); у символах поля суми — `\u00A0`, як зараз | `,` | `12 803,00 ₴` | `1 234,56` |
| `en` | `,` | `.` | `12,803.00 ₴` | `1,234.56` |

- Українська зберігає поточні символи без змін (SC-002), щоб вивід і текстові селектори ui-check не змінились.
- Сирий рядок поля введення: лише цифри й дробовий роздільник мови, без роздільника тисяч (ніколи його не містить) — значення в поле підставляються через `formatMoneyInput`/`formatReadingInput`; `,` і `.` під час введення обидва означають дріб і замінюються на роздільник мови.
- Розбір (`parseMoney`, `parseReadingInput`): приймає `,` і `.` як дріб; значення зберігається числом (копійки / показник) — незалежне від мови.

> **Замінено** контрактом [specs/018-app-localization/contracts/i18n.md](../../018-app-localization/contracts/i18n.md): з фічі 018 документ відкривається мовою застосунку (вибір на екрані «Мова»), а не мовою пристрою; навбар і стани — тією самою мовою.

# Contract: мова документа в застосунку

## Вибір мови

`useLegalLanguage(): LegalLanguage` (`src/views/legal/use-legal-language.ts`):

- `getLocales()[0]?.languageCode === 'uk'` → `'uk'`, інакше (зокрема порожній список, `null` чи збірка без нативного модуля `ExpoLocalization`) → `'en'`. Модуль підключається ліниво, щоб його відсутність не клала застосунок.
- Обчислюється один раз на монтування екрана документа; зміна мови системи, поки екран відкритий, його не перезавантажує. Нове відкриття — нове обчислення.

## Адреса

`LegalWebDocument` для `page` і мови з хука:

| Дія | Адреса |
|---|---|
| WebView `source` | `buildEmbedUrl(legalPageUrl(page, language), scheme)` |
| `onShouldStartLoadWithRequest` | пропускає лише `legalPageUrl(page, language)` без `?…`/`#…`; решта — поза екраном (як у 015) |
| web | `openBrowserAsync(legalPageUrl(page, language))`, без embed |
| «Спробувати ще» | та сама мова, що й при відкритті |

## Що не змінюється

- Заголовок навбару — `legalPages[page].title` (українською), «Назад», тексти помилки й «Спробувати ще» — українською для обох мов.
- testID (`privacy.screen`, `terms.screen`, `signIn.privacy.screen`, …, `.loading`, `.web`, `.error`, `.retry`) — без змін, `docs/patterns/test-ids.md` не оновлюється.
- Однакова поведінка з профілю й з екрана входу.

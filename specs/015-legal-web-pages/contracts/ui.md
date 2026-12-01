# Contract: інтерфейс екрана документа

| Місце | Текст / поведінка | testID |
|---|---|---|
| Навбар | `short`, `barType='purple'`, заголовок `LegalPage.title`, «Назад» | `navigationBar.back` |
| Корінь | `NavigationView`, `contentInsets={{ bottom: 34 }}` | `privacy.screen` / `terms.screen` (профіль), `signIn.privacy.screen` / `signIn.terms.screen` (вхід) |
| Завантаження | індикатор по центру видимої області | `<корінь без .screen>.loading` |
| Сторінка | WebView, ширина картки як у поточному екрані | `….web` |
| Помилка — заголовок | «Не вдалося завантажити документ» | `….error` |
| Помилка — пояснення | «Перевірте зʼєднання з інтернетом і спробуйте ще раз.» | — |
| Помилка — кнопка | «Спробувати ще» (`ActionButton`) | `….retry` |
| Екран входу | «умови» → `/terms`, «політику приватності» → `/privacy` (`router.push`) | — |
| Профіль | рядки без змін | `profile.privacy`, `profile.terms` |

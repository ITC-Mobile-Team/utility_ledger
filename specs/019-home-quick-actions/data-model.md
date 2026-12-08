# Data Model: Швидкі дії з іконки застосунку

## UserProfile (змінюється) — `src/services/profile/types.ts`

| Поле | Тип | Опис |
| --- | --- | --- |
| `quickActionObjectId` | `string \| null` (у Firestore поле може бути відсутнє) | Адреса швидких дій; `null`/відсутнє — режим «Остання додана» |

- Зберігається в `users/{uid}` разом з рештою профілю; читається зі знімка профілю, пишеться `setQuickActionObject(id | null)` без очікування сервера.
- Валідація: id, якого немає серед неархівованих обʼєктів, **не** стирається з документа (адресу можуть повернути з архіву), але при обчисленні діє «Остання додана», а рядок у профілі показує «Остання додана».

## QuickActionTarget (обчислюване) — `src/services/quick-actions/target.ts`

```text
resolveQuickActionTarget(state: LedgerState, quickActionObjectId: string | null)
  → { object: LedgerObject; lastMonth: MonthKey | null } | null
```

1. Кандидати — `state.objects` без `archived`.
2. Немає кандидатів → `null` (дії 1 і 2 не показуються, рядок у профілі не показується).
3. `quickActionObjectId` серед кандидатів → ця адреса; інакше кандидат з найбільшим `createdAt` («Остання додана»).
4. `lastMonth` — найпізніший `MonthKey` із `getObjectMonths(state, object.id)`; немає — `null` (дія 2 не показується).

## QuickActionItem (обчислюване) — `src/services/quick-actions/items.ts`

| Поле | Значення |
| --- | --- |
| `id` | `'object' \| 'bill' \| 'outages' \| 'analytics'` |
| `title` | `object`: назва адреси (дані користувача, не перекладається); `bill`: iOS — `t.bill.title`, Android — `t.quickActions.billWithAddress(адреса)` («Розрахунок · Дім»); `outages`: `t.tabs.outages`; `analytics`: `t.tabs.analytics` |
| `subtitle` (лише iOS) | `object`: `t.quickActions.objectSubtitle` («Внести дані»); `bill`: `«<адреса> · <місяць>»` через `format`; `outages`: назва стартової черги, якщо є; `analytics`: немає |
| `icon` | R2 |
| `params` | `object`: `{ objectId }`; `bill`: `{ objectId, month }`; інші — `{}` |

Порядок: `object`, `bill`, `outages`, `analytics`; відсутні пропускаються (FR-002). Без входу/онбордингу — лише `outages`, `analytics`.

## PendingQuickAction (стан модуля) — `src/services/quick-actions/pending.ts`

- `{ id, params } | null`; `setPending`, `takePending`, `hasPending`, `subscribePending(listener) → unsubscribe` (сповіщає про нову дію, коли застосунок уже відкритий).
- Заповнює `useQuickActionCapture` (лише коли таби доступні), забирає `useQuickActionNavigation`. Повторна дія з фону замінює незабрану.

## Переходи

```text
дія вибрана ─┬─ не ввійшов / онбординг → відкинути → звичайний потік
             └─ таби доступні → pending → (дані завантажено) → перехід (R3)
                                             └─ адреси вже немає → список обʼєктів
```

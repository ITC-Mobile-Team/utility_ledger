# Навігація з коду

Переходи робимо через хук `useRouter()` з `expo-router`. Глобальний обʼєкт `router` (`import { router } from 'expo-router'`) не використовуємо: його забороняє правило `no-restricted-imports` в `eslint.config.js`.

## Чому не глобальний `router`

На Android Activity перестворюється без перезапуску процесу, коли змінюється конфігурація, якої немає в `android:configChanges`: щільність екрана (`adb shell wm density 546`), розмір шрифту, мова системи тощо. React Native тоді запускає новий корінь (`Running "main" with {"rootTag":…}`), а JS-модулі лишаються ті самі. Новий корінь монтується **раніше**, ніж розмонтовується старий:

1. Новий `ExpoRoot` привʼязує глобальний `router` до своєї черги переходів (`ImperativeRoutingQueueBridge` у `expo-router/build/global-state/routingQueueContext.js`). У dev LogBox попереджає «Looks like you have multiple navigation containers…» та «configured linking in multiple places».
2. Старий корінь розмонтовується, і його cleanup скидає глобальний `router` до `unboundRouter`.
3. Відтепер кожен виклик `router.push(...)` кидає «The imperative router is unavailable before the first render has finished», аж до перезапуску застосунку.

`useRouter()` повертає роутер, привʼязаний до контексту свого дерева (`useRouterActions`), тому cleanup старого кореня на нього не впливає.

## Як писати

- У компоненті чи хуку: `const router = useRouter();` на початку функції, далі `router.push(...)`, `router.back()`, `router.setParams(...)`.
- Обробники на рівні модуля (`const open = () => router.push(...)` поза компонентом) переносимо в компонент. Якщо готовий JSX використовують кілька компонентів, виносимо його в окремий маленький компонент з власним `useRouter()` (приклад: `SettingsButton` у `src/app/(tabs)/(outages)/index.tsx`).
- У `useEffect` / `useCallback` додаємо `router` у залежності (він стабільний, поки не зміниться черга).
- Попередження LogBox про кілька контейнерів після перестворення Activity лишаються: вони лише для dev і самі по собі нічого не ламають.

## Як перевірити на Android

```bash
adb shell wm density 546   # Activity перестворюється
# тап по картці обʼєкта → відкривається обʼєкт
adb shell wm density reset
```

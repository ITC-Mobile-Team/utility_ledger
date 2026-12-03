import type { uk } from './uk';

export type AppLanguage = 'uk' | 'en';

// Розширює літерали еталонного словника до `string`, функції лишає з їхніми
// сигнатурами: англійський словник мусить мати рівно ті самі ключі й ті самі
// параметри функцій, інакше `tsc` не пропустить збірку (FR-012)
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { readonly [K in keyof T]: Widen<T[K]> }
        : T;

export type Translations = Widen<typeof uk>;

export type GroupTranslations<K extends keyof Translations> = Translations[K];

export type Separators = {
  decimal: ',' | '.';
  group: ' ' | ',';
  // Роздільник тисяч у символах поля суми (нерозривний для української)
  inputGroup: ' ' | ',';
};

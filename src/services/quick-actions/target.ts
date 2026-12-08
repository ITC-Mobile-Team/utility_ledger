import {
  getActiveObjects,
  getObjectMonths,
  type LedgerObject,
  type LedgerState,
  type MonthKey,
} from '@/services/ledger';

export type QuickActionTarget = {
  object: LedgerObject;
  // Останній доданий місяць адреси; null — місяців немає
  lastMonth: MonthKey | null;
};

// Адреса швидких дій: вибрана в профілі, якщо вона серед неархівованих, інакше
// «Остання додана» — неархівована з найбільшим createdAt. Вибір, якого вже
// немає серед неархівованих, з профілю не стирається: адресу можуть повернути
// з архіву
export function getQuickActionObject(
  state: LedgerState,
  quickActionObjectId: string | null,
): LedgerObject | null {
  const candidates = getActiveObjects(state);
  if (candidates.length === 0) return null;
  const selected = quickActionObjectId
    ? candidates.find((object) => object.id === quickActionObjectId)
    : undefined;
  if (selected) return selected;
  return candidates.reduce((latest, object) =>
    object.createdAt > latest.createdAt ? object : latest,
  );
}

// Чи вибрана в профілі адреса ще діє (інакше рядок показує «Остання додана»)
export function isQuickActionObjectSelected(
  state: LedgerState,
  quickActionObjectId: string | null,
) {
  return (
    quickActionObjectId !== null &&
    getActiveObjects(state).some((object) => object.id === quickActionObjectId)
  );
}

export function resolveQuickActionTarget(
  state: LedgerState,
  quickActionObjectId: string | null,
): QuickActionTarget | null {
  const object = getQuickActionObject(state, quickActionObjectId);
  if (!object) return null;
  // getObjectMonths сортує від найпізнішого
  const lastMonth = getObjectMonths(state, object.id)[0] ?? null;
  return { object, lastMonth };
}

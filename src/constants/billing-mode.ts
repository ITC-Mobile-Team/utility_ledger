import type { RadioItem } from '@/components/radio-group';
import { dictionaries } from '@/i18n/format';
import type { Translations } from '@/i18n/types';

export type BillingMode = 'meter' | 'fixed' | 'day' | 'invoice';

// Порядок режимів у формі послуги; назви й описи — у словнику
// (`t.services.billingModes`)
export const billingModeValues = [
  'meter',
  'fixed',
  'day',
  'invoice',
] as const satisfies readonly BillingMode[];

// Варіанти RadioGroup мовою словника: `getBillingModeItems(t)`
export const getBillingModeItems = (
  t: Translations,
): RadioItem<BillingMode>[] =>
  billingModeValues.map((value) => ({
    value,
    title: t.services.billingModes[value].title,
    subtitle: t.services.billingModes[value].subtitle,
  }));

/** @deprecated — `getBillingModeItems(t)` (spec 018); лишається для preview */
export const billingModes = getBillingModeItems(dictionaries.uk);

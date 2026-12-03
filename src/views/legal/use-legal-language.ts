import type { LegalLanguage } from '@/constants/legal';
import { useI18n } from '@/i18n';

// Мова опублікованого документа — мова застосунку (вибір на екрані «Мова» або,
// для «Як у системі», мова пристрою): українська → `/uk/`, англійська → корінь
// сайту. Змінюється разом з мовою застосунку (spec 018, FR-011).
// Контракт — specs/018-app-localization/contracts/i18n.md
export function useLegalLanguage(): LegalLanguage {
  return useI18n().language;
}

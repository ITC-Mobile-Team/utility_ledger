import type { GroupTranslations } from '../types';

export const startTab: GroupTranslations<'startTab'> = {
  title: 'Start tab',
  a11y: (tab: string) => `Start tab, ${tab}`,
};

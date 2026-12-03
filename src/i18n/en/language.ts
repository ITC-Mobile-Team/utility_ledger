import type { GroupTranslations } from '../types';

export const language: GroupTranslations<'language'> = {
  title: 'Language',
  subtitle: 'App language',
  system: 'System',
  systemHint: (name: string) => `Now — ${name}`,
  names: { uk: 'Ukrainian', en: 'English' },
};

import type { GroupTranslations } from '../types';

export const theme: GroupTranslations<'theme'> = {
  title: 'Theme',
  subtitle: 'App appearance',
  options: {
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
  descriptions: {
    system: 'Follows your phone’s theme',
    light: 'Always light',
    dark: 'Always dark, easy on the eyes at night',
  },
};

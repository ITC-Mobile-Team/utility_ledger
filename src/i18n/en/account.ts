import type { GroupTranslations } from '../types';

export const account: GroupTranslations<'account'> = {
  signInMethod: 'Sign-in method',
  connected: 'Connected',
  appleSubtitle: 'Apple ID · passwordless sign-in',
  googleSubtitle: 'Google account · passwordless sign-in',
  noName: 'No name',
  noEmail: 'No email',
  hiddenAppleEmail: (masked: string) => `Hidden Apple email · ${masked}`,
  setUp: 'Set up',
  loading: 'Loading profile',
};

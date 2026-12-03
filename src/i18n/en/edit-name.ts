import type { GroupTranslations } from '../types';

export const editName: GroupTranslations<'editName'> = {
  title: 'Your name',
  subtitle: 'How the app should address you',
  field: 'Name',
  placeholder: 'Enter your name',
  fromProvider: (provider: string) => `From ${provider}`,
  providerHint: (account: string) =>
    `Your name was filled in at sign-up. Changing it here doesn’t affect your ${account}.`,
  appleAccount: 'Apple ID',
  googleAccount: 'Google account',
  saveFailed: 'Couldn’t save',
  saveFailedMessage: 'Please try again.',
};

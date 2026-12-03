import type { GroupTranslations } from '../types';

export const profile: GroupTranslations<'profile'> = {
  title: 'Profile',
  subtitle: 'Name, documents and account',
  sections: {
    account: 'Account',
    notifications: 'Notifications',
    app: 'App',
    documents: 'Documents',
  },
  editName: 'Change name',
  outageNotifications: 'Power outages',
  notificationsOn: 'Warn before scheduled outages',
  notificationsOff: 'Notifications are off',
  theme: 'Theme',
  language: 'Language',
  privacy: 'Privacy Policy',
  privacyHint: 'What data we store and why',
  terms: 'Terms of Use',
  termsHint: 'Rules for using the app',
  signOut: 'Sign out',
  signOutConfirm: 'Sign out of your account?',
  deleteAccount: 'Delete account',
  deleteConfirm: 'Delete account?',
  deleteMessage:
    'Your account and all your data will be deleted permanently. This can’t be undone.',
  deleteFailed: 'Couldn’t delete the account',
  deleteFailedMessage: 'Check your internet connection and try again.',
  version: (version: string) => `Utility Ledger · version ${version}`,
};

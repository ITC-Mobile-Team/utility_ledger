import type { GroupTranslations } from '../types';

export const auth: GroupTranslations<'auth'> = {
  welcome: {
    title: 'Utility bills without the hassle',
    subtitle:
      'Add an address, track meter readings and keep your bills in one place.',
    signIn: 'Sign in or sign up',
  },
  signIn: {
    title: 'Sign in',
    heading: 'Your data, always with you',
    text: 'Sign in with Apple or Google. Your account is created automatically the first time.',
    apple: 'Continue with Apple',
    google: 'Continue with Google',
    noPasswordsTitle: 'No passwords',
    noPasswordsText:
      'We only receive your name and email from the sign-in provider.',
  },
  error: {
    title: 'Sign in',
    heading: 'Couldn’t sign in',
    text: (provider: string) =>
      `Sign-in with ${provider} was cancelled or something went wrong. Try again or choose another sign-in method.`,
    retry: 'Try again',
    otherMethod: 'Another sign-in method',
  },
  legal: {
    prefix: 'By continuing, you accept the ',
    terms: 'terms',
    and: ' and ',
    privacy: 'privacy policy',
    suffix: '.',
  },
  splash: {
    loading: 'Utility Ledger, loading',
    tagline: 'Utility bills under control',
  },
};

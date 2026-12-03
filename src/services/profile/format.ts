import type { Translations } from '@/i18n/types';
import type { SignInMethod } from '@/services/auth';
import type { UserProfile } from './types';

const APPLE_RELAY_DOMAIN = 'privaterelay.appleid.com';

// Перший символ за кодовими точками, щоб не розрізати емодзі навпіл
export const getInitial = (name: string | null | undefined) =>
  Array.from(name?.trim() ?? '')[0]?.toLocaleUpperCase('uk') ?? '?';

export const getDisplayName = (profile: UserProfile | null, t: Translations) =>
  profile?.name ?? t.account.noName;

const maskEmail = (email: string) => {
  const [local = '', domain] = email.split('@');
  if (!domain) return email;
  return `${Array.from(local)[0] ?? ''}••••@${domain}`;
};

export const formatProfileEmail = (
  email: string | null | undefined,
  t: Translations,
) => {
  if (!email) return t.account.noEmail;
  if (email.toLowerCase().endsWith(`@${APPLE_RELAY_DOMAIN}`)) {
    return t.account.hiddenAppleEmail(maskEmail(email));
  }
  return maskEmail(email);
};

export const getProviderName = (method: SignInMethod) =>
  method === 'apple' ? 'Apple' : 'Google';

export const getProviderSubtitle = (
  method: SignInMethod | null,
  t: Translations,
) => {
  if (method === 'apple') return t.account.appleSubtitle;
  if (method === 'google') return t.account.googleSubtitle;
  return null;
};

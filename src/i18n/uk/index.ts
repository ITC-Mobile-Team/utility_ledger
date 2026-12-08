// Еталонний словник: по файлу на групу ключів (docs/patterns/localization.md).
// Збірник лише підключає групи — нові ключі додаються у файли груп
import { common } from './common';
import { tabs } from './tabs';
import { onboarding } from './onboarding';
import { auth } from './auth';
import { objects } from './objects';
import { services } from './services';
import { month } from './month';
import { reading } from './reading';
import { amount } from './amount';
import { bill } from './bill';
import { analytics } from './analytics';
import { outages } from './outages';
import { profile } from './profile';
import { account } from './account';
import { editName } from './edit-name';
import { language } from './language';
import { theme } from './theme';
import { startTab } from './start-tab';
import { quickActions } from './quick-actions';
import { legal } from './legal';
import { notifications } from './notifications';
import { errors } from './errors';
import { format } from './format';

export const uk = {
  common,
  tabs,
  onboarding,
  auth,
  objects,
  services,
  month,
  reading,
  amount,
  bill,
  analytics,
  outages,
  profile,
  account,
  editName,
  language,
  theme,
  startTab,
  quickActions,
  legal,
  notifications,
  errors,
  format,
} as const;

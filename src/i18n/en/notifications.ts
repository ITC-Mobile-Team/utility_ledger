import type { GroupTranslations } from '../types';

export const notifications: GroupTranslations<'notifications'> = {
  channelName: 'Power outages',
  title: (lead: string) => `Power off in ${lead}`,
  queueNamed: (name: string, id: string) => `${name} · queue ${id}`,
  queue: (id: string) => `Queue ${id}`,
  body: (queue: string, from: string, to: string) =>
    `${queue}: ${from} – ${to}`,
  permissionTitle: 'Notifications are off',
  permissionMessage:
    'Allow notifications for the app in Settings to get outage warnings.',
  openSettings: 'Settings',
  exactAlarmTitle: 'On-time reminders',
  exactAlarmMessage:
    'To get the warning exactly at the chosen time before an outage, allow "Alarms & reminders" for the app. Otherwise Android may delay it by up to an hour.',
  exactAlarmLater: 'Not now',
  exactAlarmAllow: 'Allow',
};

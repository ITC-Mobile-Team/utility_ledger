import type { GroupTranslations } from '../types';

export const quickActions: GroupTranslations<'quickActions'> = {
  objectSubtitle: 'Add readings',
  billSubtitle: (address: string, month: string) => `${address} · ${month}`,
  billWithAddress: (address: string) => `Bill · ${address}`,
  profileRow: 'Quick actions address',
  lastAdded: 'Last added',
  a11y: (value: string) => `Quick actions address, ${value}`,
};

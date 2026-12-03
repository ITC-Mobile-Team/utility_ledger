import type { GroupTranslations } from '../types';

export const reading: GroupTranslations<'reading'> = {
  addTitle: 'Add reading',
  editTitle: 'Edit reading',
  serviceSubtitle: (tariff: string) => `Reading · rate ${tariff}`,
  entered: 'Entered',
  day: '☀️ DAY',
  night: '🌙 NIGHT',
  meter: 'METER READING',
  editNote: 'The month’s bill will update with the new value.',
  addNote: 'Saved only for this service and month.',
  saveChanges: 'Save changes',
  save: 'Save reading',
  reset: 'Reset reading',
  hintEmpty: (length: number) =>
    `Enter ${length} digits left to right, as on the meter`,
  hintTooSmall: 'Lower than the previous reading — check the digits',
  hintComplete: (length: number) => `All ${length} digits entered`,
  hintDigit: (index: number, length: number) => `Digit ${index} of ${length}`,
  lessThanPrevious: 'Below previous',
  previous: 'Previous',
  consumed: 'Used',
};

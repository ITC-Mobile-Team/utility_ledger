import type { GroupTranslations } from '../types';

export const objects: GroupTranslations<'objects'> = {
  list: {
    title: 'Objects',
    empty: 'No addresses yet',
    subtitle: (count: number, word: string, monthTitle: string) =>
      `${count} ${word} · ${monthTitle}`,
    add: 'Add address',
    archive: 'Archive',
    emptyTitle: 'Add your first address',
    emptyMessage:
      'An apartment, house or office — then you can add services and enter readings every month.',
    section: 'Your addresses',
  },
  archive: {
    title: 'Archive',
    emptyTitle: 'Archive is empty',
    emptyMessage:
      'Archive an address from its details to hide it from the list without losing its history.',
    includeInAnalytics: 'Include in analytics',
  },
  card: {
    enterReadings: (month: string) => `Enter readings for ${month}`,
    filled: (month: string) => `${month} complete`,
  },
  form: {
    addTitle: 'Add new address',
    editTitle: 'Edit address',
    addSubtitle: 'To track utility bills for one more property.',
    editSubtitle: 'Change the property’s name or address.',
    name: 'Name *',
    namePlaceholder: 'Apartment in Poltava',
    nameHint: 'This is how the property will appear in lists and analytics.',
    addressSection: 'ADDRESS · OPTIONAL',
    city: 'City or town',
    cityEmpty: 'Not set',
    street: 'Street',
    streetPlaceholder: 'E.g. Sobornosti',
    house: 'House',
    apartment: 'Apartment',
    building: 'Building',
    addressHint:
      'You can fill in the address later — only the name is required.',
  },
  added: {
    title: 'Address added',
    message:
      'The utility log for the new address is ready. Add services to start tracking.',
  },
  cityPicker: {
    title: 'City or town',
    subtitle: 'You can skip this and add it later',
    search: 'Search cities',
    notFound: 'Nothing found',
  },
  object: {
    addMonth: 'Add month',
    addService: 'Add service',
    services: 'Services',
    edit: 'Edit',
    archive: 'Archive',
    restore: 'Restore from archive',
    delete: 'Delete',
    deleteConfirm: 'Delete address?',
    deleteMessage:
      'All services, readings and totals for this address will be deleted permanently.',
    archiveConfirm: 'Archive address?',
    archiveMessage:
      'The address will disappear from the list, and its full history will be kept in the archive.',
    deleteMonthConfirm: (month: string) => `Delete “${month}”?`,
    deleteMonthMessage: 'Readings and totals for this month will be deleted.',
    archivedEmptyTitle: 'No months',
    archivedEmptyMessage:
      'This address is archived. Restore it to add months and services.',
    emptyTitle: 'No months yet',
    emptyNoServicesMessage:
      'Add a service — electricity, water or internet — to enter readings and calculate totals. You can also add a month right away.',
    emptyMessage: 'Add a month to enter readings and calculate totals.',
    pickMonth: 'Choose a month',
    monthNew: 'New',
    monthNeedsReadings: 'Readings needed',
    monthFilled: 'Complete',
  },
};

import type { GroupTranslations } from '../types';

export const onboarding: GroupTranslations<'onboarding'> = {
  pages: {
    addresses: {
      title: 'All your addresses in one place',
      subtitle:
        'Your apartment, your parents’ house or an office — add each address and its services: electricity, water, gas or internet.',
    },
    readings: {
      title: 'Readings in a minute',
      subtitle:
        'Enter a meter reading and the app calculates usage and the amount at your tariff.',
    },
    analytics: {
      title: 'See where your money goes',
      subtitle:
        'Analytics for any period: which services cost the most and how spending changes month to month.',
    },
  },
  next: 'Next',
  start: 'Get started',
  skip: 'Skip',
  counter: (current: number, total: number) => `${current} of ${total}`,
  demo: {
    objectName: 'Apartment',
    street: 'Sobornosti',
    parentsAddress: 'Shevchenka, 8',
    parentsHouse: 'Parents’ house',
    consumed: 'Used',
    consumedValue: '+125 kWh',
    toPay: 'To pay',
    tariffLine: (price: string) => `125 × ${price} at your tariff`,
    spending: 'Spending · 8 months',
  },
};

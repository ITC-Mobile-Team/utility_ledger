import type { City } from '@/services/ledger';

// Місто зі списку застосунку. `name` і `region` — українською, саме вони
// зберігаються в обʼєкті й налаштуваннях «Світла»; англійські назви —
// транслітерація КМУ 2010 лише для показу (getCityLabel у src/i18n/format.ts)
export type CityEntry = City & { nameEn: string; regionEn: string };

export const cities: readonly CityEntry[] = [
  {
    name: 'Полтава',
    region: 'Полтавська обл.',
    nameEn: 'Poltava',
    regionEn: 'Poltava Oblast',
  },
  { name: 'Київ', region: 'м. Київ', nameEn: 'Kyiv', regionEn: 'Kyiv City' },
  {
    name: 'Харків',
    region: 'Харківська обл.',
    nameEn: 'Kharkiv',
    regionEn: 'Kharkiv Oblast',
  },
  {
    name: 'Львів',
    region: 'Львівська обл.',
    nameEn: 'Lviv',
    regionEn: 'Lviv Oblast',
  },
  {
    name: 'Дніпро',
    region: 'Дніпропетровська обл.',
    nameEn: 'Dnipro',
    regionEn: 'Dnipropetrovsk Oblast',
  },
  {
    name: 'Одеса',
    region: 'Одеська обл.',
    nameEn: 'Odesa',
    regionEn: 'Odesa Oblast',
  },
  {
    name: 'Запоріжжя',
    region: 'Запорізька обл.',
    nameEn: 'Zaporizhzhia',
    regionEn: 'Zaporizhzhia Oblast',
  },
  {
    name: 'Вінниця',
    region: 'Вінницька обл.',
    nameEn: 'Vinnytsia',
    regionEn: 'Vinnytsia Oblast',
  },
  {
    name: 'Чернігів',
    region: 'Чернігівська обл.',
    nameEn: 'Chernihiv',
    regionEn: 'Chernihiv Oblast',
  },
  {
    name: 'Черкаси',
    region: 'Черкаська обл.',
    nameEn: 'Cherkasy',
    regionEn: 'Cherkasy Oblast',
  },
  {
    name: 'Суми',
    region: 'Сумська обл.',
    nameEn: 'Sumy',
    regionEn: 'Sumy Oblast',
  },
  {
    name: 'Житомир',
    region: 'Житомирська обл.',
    nameEn: 'Zhytomyr',
    regionEn: 'Zhytomyr Oblast',
  },
  {
    name: 'Хмельницький',
    region: 'Хмельницька обл.',
    nameEn: 'Khmelnytskyi',
    regionEn: 'Khmelnytskyi Oblast',
  },
  {
    name: 'Рівне',
    region: 'Рівненська обл.',
    nameEn: 'Rivne',
    regionEn: 'Rivne Oblast',
  },
  {
    name: 'Луцьк',
    region: 'Волинська обл.',
    nameEn: 'Lutsk',
    regionEn: 'Volyn Oblast',
  },
  {
    name: 'Тернопіль',
    region: 'Тернопільська обл.',
    nameEn: 'Ternopil',
    regionEn: 'Ternopil Oblast',
  },
  {
    name: 'Івано-Франківськ',
    region: 'Івано-Франківська обл.',
    nameEn: 'Ivano-Frankivsk',
    regionEn: 'Ivano-Frankivsk Oblast',
  },
  {
    name: 'Ужгород',
    region: 'Закарпатська обл.',
    nameEn: 'Uzhhorod',
    regionEn: 'Zakarpattia Oblast',
  },
  {
    name: 'Чернівці',
    region: 'Чернівецька обл.',
    nameEn: 'Chernivtsi',
    regionEn: 'Chernivtsi Oblast',
  },
  {
    name: 'Кропивницький',
    region: 'Кіровоградська обл.',
    nameEn: 'Kropyvnytskyi',
    regionEn: 'Kirovohrad Oblast',
  },
  {
    name: 'Миколаїв',
    region: 'Миколаївська обл.',
    nameEn: 'Mykolaiv',
    regionEn: 'Mykolaiv Oblast',
  },
  {
    name: 'Херсон',
    region: 'Херсонська обл.',
    nameEn: 'Kherson',
    regionEn: 'Kherson Oblast',
  },
  {
    name: 'Кременчук',
    region: 'Полтавська обл.',
    nameEn: 'Kremenchuk',
    regionEn: 'Poltava Oblast',
  },
  {
    name: 'Біла Церква',
    region: 'Київська обл.',
    nameEn: 'Bila Tserkva',
    regionEn: 'Kyiv Oblast',
  },
];

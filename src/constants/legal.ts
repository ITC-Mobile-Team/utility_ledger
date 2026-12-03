// Тексти політики конфіденційності, умов використання й сторінки підтримки
// двома мовами — одне джерело для HTML-сторінок (`npm run legal:build`) і
// адрес, які відкриває екран документа в застосунку.
// Без імпортів: файл читає Node-скрипт поза бандлером.

export type LegalLanguage = 'uk' | 'en';

export type LegalSection = {
  title: string;
  body?: string;
  items?: string[];
};

export type LegalDocumentContent = {
  title: string;
  badge: string;
  intro: string;
  sections: LegalSection[];
};

export type LegalSupportContent = {
  title: string;
  intro: string;
  contactTitle: string;
  contactBody: string;
  deleteTitle: string;
  deleteBody: string;
  documentsTitle: string;
};

export type LegalSiteContent = {
  language: LegalLanguage;
  // Назва мови її ж мовою — підпис перемикача на сторінках
  languageName: string;
  updated: string;
  privacy: LegalDocumentContent;
  terms: LegalDocumentContent;
  support: LegalSupportContent;
  descriptions: { support: string; privacy: string; terms: string };
};

export const LEGAL_APP_NAME = 'Utility Ledger';
export const LEGAL_DEVELOPER = 'Bohdan Pokhidnia';
export const LEGAL_EMAIL = 'bohdan.pokhidnia@itechcraft.com';

// Опублікована адреса сайту (GitHub Pages, див. docs/legal-pages.md): англійська
// версія в корені, українська — у /uk/. Використовується і для hreflang.
export const LEGAL_SITE_URL =
  'https://itc-mobile-team.github.io/utility_ledger';
// EXPO_PUBLIC_LEGAL_BASE_URL — лише для розробки: локальна копія legal/
// (`python3 -m http.server 8090 -d legal`), поки зміни сторінок не задеплоєні.
export const LEGAL_BASE_URL =
  process.env.EXPO_PUBLIC_LEGAL_BASE_URL || LEGAL_SITE_URL;

const UK_UPDATED = '1 грудня 2026 року';

const privacyUk: LegalDocumentContent = {
  title: 'Політика конфіденційності',
  badge: `Оновлено: ${UK_UPDATED}`,
  intro: `Ця політика пояснює, які дані збирає застосунок ${LEGAL_APP_NAME} (далі — «застосунок»), як вони використовуються й зберігаються та як ви можете ними керувати. Застосунок розробляє й підтримує ${LEGAL_DEVELOPER} (далі — «ми»).`,
  sections: [
    {
      title: '1. Які дані ми збираємо',
      body: 'Ми збираємо лише те, без чого застосунок не працює:',
      items: [
        'Дані акаунта: імʼя та email, які передає Apple або Google під час входу, спосіб входу й технічний ідентифікатор акаунта. Якщо під час входу через Apple ви обрали «Приховати email», ми отримуємо лише проміжну адресу Apple.',
        'Дані, які ви вносите самі: назви й адреси обʼєктів, послуги, тарифи, показники лічильників, кількість днів, суми й місяці обліку, а також позначки архіву.',
        'Налаштування графіків відключень: обране місто й черги.',
        'Налаштування пристрою: тема, стартова вкладка, факт проходження знайомства із застосунком, увімкнення сповіщень і збережені графіки відключень. Вони зберігаються лише на вашому пристрої й нам не передаються.',
      ],
    },
    {
      title: '2. Чого ми не збираємо',
      body: 'Застосунок не отримує вашу геолокацію, контакти, фото, мікрофон чи камеру, не приймає платежі й не зберігає платіжні дані. Ми не використовуємо рекламу, рекламні ідентифікатори, аналітику поведінки чи сторонні трекери й не відстежуємо вас в інших застосунках і на сайтах.',
    },
    {
      title: '3. Навіщо ми використовуємо дані',
      items: [
        'щоб ви могли увійти й користуватися своїм акаунтом;',
        'щоб зберігати ваші записи, рахувати суми за місяць і показувати аналітику;',
        'щоб синхронізувати дані між вашими пристроями й зберігати їх без інтернету;',
        'щоб показувати графіки відключень і, якщо ви їх увімкнули, нагадувати про відключення світла.',
      ],
    },
    {
      title: '4. Сервіси, які обробляють дані',
      body: 'Ми не продаємо й не передаємо ваші дані для реклами. Дані обробляють лише сервіси, без яких застосунок не працює:',
      items: [
        'Google Firebase (Google LLC): Firebase Authentication — вхід і акаунт; Cloud Firestore — зберігання й синхронізація ваших даних. Дані зберігаються на серверах Google Cloud, які можуть розташовуватися за межами України. Політика Google: https://policies.google.com/privacy',
        'Apple (Sign in with Apple) і Google (Google Sign-In) — підтвердження вашої особи під час входу. На їхній бік застосунок не передає записи, які ви вносите.',
        'Джерела графіків відключень: неофіційний агрегатор svitlo-proxy (дані сайту svitlo.live) і сайт ПАТ «Полтаваобленерго» (для Полтави й Кременчука). Застосунок лише завантажує з них загальні графіки й не надсилає жодних даних акаунта чи обраних черг; як і під час будь-якого запиту в інтернеті, ці сервери бачать технічні дані запиту, зокрема IP-адресу.',
        'Посилання на сайти обленерго відкриваються в браузері; на цих сайтах діють їхні власні правила.',
      ],
    },
    {
      title: '5. Сповіщення',
      body: 'Нагадування про відключення світла плануються локально на вашому пристрої за збереженим графіком. Застосунок не використовує push-токени й не надсилає сповіщення через сервер. Сповіщення можна вимкнути в застосунку або в налаштуваннях пристрою.',
    },
    {
      title: '6. Як довго ми зберігаємо дані',
      body: 'Дані зберігаються, поки існує ваш акаунт. Коли ви видаляєте акаунт у розділі «Профіль», застосунок одразу видаляє всі ваші записи з хмари й акаунт Firebase, а на iOS ще й відкликає доступ застосунку до вашого Apple ID. Залишкові копії в інфраструктурі Google видаляються відповідно до її політик. Копія даних у памʼяті застосунку на інших ваших пристроях стає недоступною і зникає разом із застосунком після його видалення з цього пристрою. Після виходу з акаунта дані лишаються прихованими на пристрої, щоб повторний вхід показав їх одразу.',
    },
    {
      title: '7. Безпека',
      body: 'Дані передаються зашифрованим зʼєднанням. Правила доступу до бази даних дозволяють кожному акаунту читати й змінювати лише власні дані.',
    },
    {
      title: '8. Ваші права',
      body: 'Ви можете в будь-який момент переглянути й виправити свої дані в застосунку, змінити імʼя та видалити акаунт разом з усіма записами в розділі «Профіль». Також ви можете написати нам, щоб отримати копію даних, виправити чи видалити їх або відкликати згоду на обробку. Якщо вважаєте, що ваші права порушено, ви можете звернутися до Уповноваженого Верховної Ради України з прав людини або до органу із захисту даних своєї країни.',
    },
    {
      title: '9. Діти',
      body: 'Застосунок не призначений для дітей молодше 13 років, і ми свідомо не збираємо їхніх даних. Якщо ви вважаєте, що дитина надала нам дані, напишіть нам — ми їх видалимо.',
    },
    {
      title: '10. Зміни політики',
      body: 'Ми можемо оновлювати цю політику. Дата останньої редакції вказана вгорі. Про суттєві зміни ми повідомимо в застосунку.',
    },
    {
      title: '11. Контакти',
      body: `Питання щодо приватності й запити щодо даних: ${LEGAL_EMAIL}.`,
    },
  ],
};

const termsUk: LegalDocumentContent = {
  title: 'Умови використання',
  badge: `Набирають чинності: ${UK_UPDATED}`,
  intro: `Ці умови регулюють користування застосунком ${LEGAL_APP_NAME}, який розробляє ${LEGAL_DEVELOPER}. Встановлюючи застосунок або користуючись ним, ви погоджуєтеся з цими умовами й з Політикою конфіденційності.`,
  sections: [
    {
      title: '1. Що робить застосунок',
      body: 'Застосунок допомагає вести облік комунальних послуг: зберігати показники лічильників і тарифи, рахувати суми, переглядати аналітику й графіки відключень світла. Застосунок безкоштовний, не приймає платежі й не передає показники постачальникам послуг.',
    },
    {
      title: '2. Ваш акаунт',
      body: 'Вхід відбувається через Apple або Google. Ви відповідаєте за доступ до свого пристрою й акаунта провайдера та за дані, які вносите.',
    },
    {
      title: '3. Точність розрахунків',
      body: 'Суми рахуються за тарифами й показниками, які ви вносите самі. Вони довідкові й можуть відрізнятися від рахунку постачальника. Остаточну суму до сплати визначає постачальник послуги.',
    },
    {
      title: '4. Графіки відключень',
      body: 'Графіки відключень світла застосунок отримує зі сторонніх джерел, зокрема неофіційних. Вони мають довідковий характер, можуть бути неповними, застарілими чи відрізнятися від фактичних відключень. Сповіщення можуть надійти із запізненням або не надійти. Звіряйте графік з офіційним сайтом свого обленерго й не покладайтеся на застосунок у ситуаціях, де від наявності світла залежать здоровʼя, безпека чи майно.',
    },
    {
      title: '5. Допустиме використання',
      body: 'Не намагайтеся порушити роботу застосунку чи сервісів, через які він працює, обійти обмеження доступу, отримати доступ до чужих даних або використовувати застосунок з незаконною метою.',
    },
    {
      title: '6. Інтелектуальна власність',
      body: 'Застосунок, його дизайн і код належать розробнику. Дані, які ви вносите, належать вам: ми використовуємо їх лише для роботи застосунку, як описано в Політиці конфіденційності.',
    },
    {
      title: '7. Відмова від гарантій',
      body: 'Застосунок надається «як є». Ми докладаємо зусиль, щоб він працював стабільно, але не гарантуємо безперервної, безпомилкової роботи чи доступності сторонніх сервісів і джерел даних.',
    },
    {
      title: '8. Обмеження відповідальності',
      body: 'У межах, дозволених законом, розробник не відповідає за непрямі збитки, втрату даних чи прибутку, а також за рішення, ухвалені на підставі розрахунків або графіків відключень у застосунку.',
    },
    {
      title: '9. Видалення акаунта',
      body: 'Ви можете видалити акаунт у будь-який момент у розділі «Профіль». Разом з ним назавжди видаляються всі ваші записи. Ми можемо обмежити доступ до застосунку, якщо ви порушуєте ці умови.',
    },
    {
      title: '10. App Store',
      body: 'Якщо ви завантажили застосунок з App Store, додатково діють Стандартні умови ліцензії Apple для застосунків (https://www.apple.com/legal/internet-services/itunes/dev/stdeula/). Apple не є стороною цих умов і не відповідає за застосунок чи його підтримку.',
    },
    {
      title: '11. Застосовне право',
      body: 'Ці умови регулюються законодавством України, якщо обовʼязкові норми країни вашого проживання не передбачають іншого.',
    },
    {
      title: '12. Зміни умов і контакти',
      body: `Ми можемо оновлювати ці умови; про суттєві зміни повідомимо в застосунку. Продовжуючи користуватися застосунком після змін, ви погоджуєтеся з новою редакцією. Питання й підтримка: ${LEGAL_EMAIL}.`,
    },
  ],
};

const supportUk: LegalSupportContent = {
  title: 'Підтримка',
  intro: `${LEGAL_APP_NAME} допомагає вести облік комунальних послуг: показники лічильників, тарифи, суми, аналітика й графіки відключень світла.`,
  contactTitle: 'Звʼязатися з нами',
  contactBody: `Питання, помилки, пропозиції чи запити щодо даних — пишіть на ${LEGAL_EMAIL}. Ми відповідаємо українською або англійською.`,
  deleteTitle: 'Як видалити акаунт',
  deleteBody:
    'Відкрийте вкладку «Профіль» і натисніть «Видалити акаунт». Акаунт і всі ваші дані буде видалено назавжди. Якщо доступу до застосунку немає, напишіть нам з адреси, привʼязаної до акаунта.',
  documentsTitle: 'Документи',
};

const uk: LegalSiteContent = {
  language: 'uk',
  languageName: 'Українська',
  updated: UK_UPDATED,
  privacy: privacyUk,
  terms: termsUk,
  support: supportUk,
  descriptions: {
    support: `${LEGAL_APP_NAME} — облік комунальних послуг: підтримка й документи.`,
    privacy: `Які дані збирає ${LEGAL_APP_NAME} і як ними керувати.`,
    terms: `Правила користування застосунком ${LEGAL_APP_NAME}.`,
  },
};

const EN_UPDATED = 'December 1, 2026';

// Назви кнопок і розділів застосунку — англійською з українським оригіналом у
// дужках: інтерфейс застосунку український, читач має знайти кнопку
const privacyEn: LegalDocumentContent = {
  title: 'Privacy Policy',
  badge: `Updated: ${EN_UPDATED}`,
  intro: `This policy explains what data the ${LEGAL_APP_NAME} app (the "app") collects, how it is used and stored, and how you can control it. The app is developed and maintained by ${LEGAL_DEVELOPER} ("we", "us").`,
  sections: [
    {
      title: '1. Data we collect',
      body: 'We collect only what the app cannot work without:',
      items: [
        'Account data: the name and email that Apple or Google share when you sign in, the sign-in method, and the technical account identifier. If you chose "Hide My Email" when signing in with Apple, we receive only Apple\'s relay address.',
        'Data you enter yourself: names and addresses of properties, services, tariffs, meter readings, number of days, amounts and billing months, as well as archive marks.',
        'Power outage schedule settings: the selected city and queues.',
        'Device settings: theme, start tab, whether you have completed the app introduction, notification preferences and saved outage schedules. They are stored only on your device and are not shared with us.',
      ],
    },
    {
      title: '2. What we do not collect',
      body: 'The app does not access your location, contacts, photos, microphone or camera, does not accept payments and does not store payment data. We do not use advertising, advertising identifiers, behavioral analytics or third-party trackers, and we do not track you across other apps or websites.',
    },
    {
      title: '3. Why we use data',
      items: [
        'to let you sign in and use your account;',
        'to store your records, calculate monthly amounts and show analytics;',
        'to sync data across your devices and keep it available offline;',
        'to show power outage schedules and, if you turned them on, remind you about outages.',
      ],
    },
    {
      title: '4. Services that process data',
      body: 'We do not sell your data or share it for advertising. Data is processed only by services the app cannot work without:',
      items: [
        "Google Firebase (Google LLC): Firebase Authentication for sign-in and your account; Cloud Firestore for storing and syncing your data. Data is stored on Google Cloud servers, which may be located outside Ukraine. Google's policy: https://policies.google.com/privacy",
        'Apple (Sign in with Apple) and Google (Google Sign-In) confirm your identity when you sign in. The app does not send them the records you enter.',
        'Outage schedule sources: the unofficial svitlo-proxy aggregator (data from svitlo.live) and the website of Poltavaoblenergo PJSC (for Poltava and Kremenchuk). The app only downloads general schedules from them and sends no account data or selected queues; as with any internet request, these servers see technical request data, including your IP address.',
        'Links to power distribution company websites open in the browser; those websites have their own terms.',
      ],
    },
    {
      title: '5. Notifications',
      body: 'Power outage reminders are scheduled locally on your device based on the saved schedule. The app does not use push tokens and does not send notifications through a server. You can turn notifications off in the app or in your device settings.',
    },
    {
      title: '6. How long we keep data',
      body: "Data is kept for as long as your account exists. When you delete your account under \"Profile (Профіль)\", the app immediately deletes all your records from the cloud and your Firebase account, and on iOS also revokes the app's access to your Apple ID. Residual copies in Google's infrastructure are deleted according to its policies. The copy of data in the app's memory on your other devices becomes inaccessible and disappears when the app is removed from that device. After you sign out, data stays hidden on the device so that signing in again shows it right away.",
    },
    {
      title: '7. Security',
      body: 'Data is transmitted over an encrypted connection. Database access rules allow each account to read and modify only its own data.',
    },
    {
      title: '8. Your rights',
      body: 'At any time you can view and correct your data in the app, change your name, and delete your account together with all records under "Profile (Профіль)". You can also write to us to get a copy of your data, correct or delete it, or withdraw consent to processing. If you believe your rights have been violated, you can contact the Ukrainian Parliament Commissioner for Human Rights or the data protection authority of your country.',
    },
    {
      title: '9. Children',
      body: 'The app is not intended for children under 13, and we do not knowingly collect their data. If you believe a child has provided us with data, write to us and we will delete it.',
    },
    {
      title: '10. Changes to this policy',
      body: 'We may update this policy. The date of the latest revision is shown at the top. We will notify you of significant changes in the app.',
    },
    {
      title: '11. Contact',
      body: `Privacy questions and data requests: ${LEGAL_EMAIL}.`,
    },
  ],
};

const termsEn: LegalDocumentContent = {
  title: 'Terms of Use',
  badge: `Effective: ${EN_UPDATED}`,
  intro: `These terms govern your use of the ${LEGAL_APP_NAME} app, developed by ${LEGAL_DEVELOPER}. By installing or using the app, you agree to these terms and to the Privacy Policy.`,
  sections: [
    {
      title: '1. What the app does',
      body: 'The app helps you keep track of utilities: store meter readings and tariffs, calculate amounts, view analytics and power outage schedules. The app is free, does not accept payments and does not send readings to service providers.',
    },
    {
      title: '2. Your account',
      body: 'You sign in with Apple or Google. You are responsible for access to your device and your provider account, and for the data you enter.',
    },
    {
      title: '3. Accuracy of calculations',
      body: "Amounts are calculated from the tariffs and readings you enter yourself. They are for reference only and may differ from your provider's bill. The final amount due is determined by the service provider.",
    },
    {
      title: '4. Outage schedules',
      body: 'The app gets power outage schedules from third-party sources, including unofficial ones. They are for reference only and may be incomplete, outdated or differ from actual outages. Notifications may arrive late or not at all. Check the schedule against the official website of your power distribution company and do not rely on the app in situations where health, safety or property depend on having power.',
    },
    {
      title: '5. Acceptable use',
      body: "Do not try to disrupt the app or the services it relies on, bypass access restrictions, access other people's data or use the app for unlawful purposes.",
    },
    {
      title: '6. Intellectual property',
      body: 'The app, its design and code belong to the developer. The data you enter belongs to you: we use it only to run the app, as described in the Privacy Policy.',
    },
    {
      title: '7. Disclaimer of warranties',
      body: 'The app is provided "as is". We make efforts to keep it working reliably, but we do not guarantee uninterrupted or error-free operation, or the availability of third-party services and data sources.',
    },
    {
      title: '8. Limitation of liability',
      body: 'To the extent permitted by law, the developer is not liable for indirect damages, loss of data or profit, or for decisions made based on calculations or outage schedules in the app.',
    },
    {
      title: '9. Account deletion',
      body: 'You can delete your account at any time under "Profile (Профіль)". All your records are permanently deleted with it. We may restrict access to the app if you violate these terms.',
    },
    {
      title: '10. App Store',
      body: "If you downloaded the app from the App Store, Apple's Licensed Application End User License Agreement (https://www.apple.com/legal/internet-services/itunes/dev/stdeula/) also applies. Apple is not a party to these terms and is not responsible for the app or its support.",
    },
    {
      title: '11. Governing law',
      body: 'These terms are governed by the laws of Ukraine, unless mandatory rules of your country of residence provide otherwise.',
    },
    {
      title: '12. Changes to these terms and contact',
      body: `We may update these terms; we will notify you of significant changes in the app. By continuing to use the app after changes, you agree to the new version. Questions and support: ${LEGAL_EMAIL}.`,
    },
  ],
};

const supportEn: LegalSupportContent = {
  title: 'Support',
  intro: `${LEGAL_APP_NAME} helps you keep track of utilities: meter readings, tariffs, amounts, analytics and power outage schedules.`,
  contactTitle: 'Contact us',
  contactBody: `Questions, bugs, suggestions or data requests — write to ${LEGAL_EMAIL}. We reply in Ukrainian or English.`,
  deleteTitle: 'How to delete your account',
  deleteBody:
    'Open the "Profile (Профіль)" tab and tap "Delete Account (Видалити акаунт)". Your account and all your data will be permanently deleted. If you cannot access the app, write to us from the email address linked to your account.',
  documentsTitle: 'Documents',
};

const en: LegalSiteContent = {
  language: 'en',
  languageName: 'English',
  updated: EN_UPDATED,
  privacy: privacyEn,
  terms: termsEn,
  support: supportEn,
  descriptions: {
    support: `${LEGAL_APP_NAME} — utility tracking app: support and documents.`,
    privacy: `What data ${LEGAL_APP_NAME} collects and how to control it.`,
    terms: `Rules for using the ${LEGAL_APP_NAME} app.`,
  },
};

export const legalContent: Record<LegalLanguage, LegalSiteContent> = { uk, en };

// Документи, які застосунок показує на екрані документа (опублікована сторінка у WebView).
// Назва — для навбару, завжди українською: інтерфейс застосунку одномовний.
export type LegalPageId = 'privacy' | 'terms';

// Заголовок навбару екрана документа — мовою документа (вона ж мова застосунку)
export const legalPageTitle = (page: LegalPageId, language: LegalLanguage) =>
  language === 'uk'
    ? { privacy: privacyUk.title, terms: termsUk.title }[page]
    : { privacy: privacyEn.title, terms: termsEn.title }[page];

// Адреса сторінки документа потрібною мовою: англійська — корінь сайту, українська — /uk/
export const legalPageUrl = (page: LegalPageId, language: LegalLanguage) =>
  language === 'uk'
    ? `${LEGAL_BASE_URL}/uk/${page}.html`
    : `${LEGAL_BASE_URL}/${page}.html`;

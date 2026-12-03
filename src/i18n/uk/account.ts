// Дані акаунта в профілі: спосіб входу, імʼя, пошта, налаштування «Світла»
export const account = {
  signInMethod: 'Спосіб входу',
  connected: 'Підключено',
  appleSubtitle: 'Apple ID · вхід без пароля',
  googleSubtitle: 'Google-акаунт · вхід без пароля',
  noName: 'Без імені',
  noEmail: 'Email не вказано',
  hiddenAppleEmail: (masked: string) => `Прихована пошта Apple · ${masked}`,
  setUp: 'Налаштувати',
  loading: 'Завантажуємо профіль',
} as const;

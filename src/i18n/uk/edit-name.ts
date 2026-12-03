export const editName = {
  title: 'Ваше імʼя',
  subtitle: 'Як до вас звертатися в застосунку',
  field: 'Імʼя',
  placeholder: 'Введіть імʼя',
  fromProvider: (provider: string) => `Отримано з ${provider}`,
  providerHint: (account: string) =>
    `Імʼя підставилось під час реєстрації. Зміна тут не впливає на ваш ${account}.`,
  appleAccount: 'Apple ID',
  googleAccount: 'Google-акаунт',
  saveFailed: 'Не вдалося зберегти',
  saveFailedMessage: 'Спробуйте ще раз.',
} as const;

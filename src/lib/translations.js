import i18n from 'sveltekit-i18n';

const config = {
  loaders: [
    {
      locale: 'en',
      key: 'common',
      loader: async () => (await import('./lang/en/common.json')).default,
    },
    {
      locale: 'hu',
      key: 'common',
      loader: async () => (await import('./lang/hu/common.json')).default,
    },
    {
      locale: 'de',
      key: 'common',
      loader: async () => (await import('./lang/de/common.json')).default,
    },
  ],
};

export const { t, locale, locales, loading, loadTranslations } = new i18n(
  config
);

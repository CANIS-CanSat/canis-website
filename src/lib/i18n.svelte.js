// The site's translations. English is bundled (the prerendered pages are in
// English); Hungarian and German load when they are first picked. `t` reads
// the current language, so markup that calls it follows language changes.
import en from './lang/en/common.json';

export const locales = ['en', 'hu', 'de'];

const loaders = {
  hu: () => import('./lang/hu/common.json'),
  de: () => import('./lang/de/common.json'),
};

const dictionaries = { en };
let current = $state('en');
let requested = 'en';

export const i18n = {
  get locale() {
    return current;
  },
};

export async function setLocale(lang) {
  if (!locales.includes(lang)) return;
  requested = lang;
  dictionaries[lang] ??= (await loaders[lang]()).default;
  // a quicker, later pick wins
  if (requested !== lang) return;
  current = lang;
  document.documentElement.lang = lang;
}

const lookup = (dictionary, key) =>
  key.split('.').reduce((node, part) => node?.[part], dictionary);

// A text by its key ('teamTitle', 'parts2025.battery.name'); the English one
// if the current language lacks it.
export function t(key) {
  return lookup(dictionaries[current], key) ?? lookup(en, key) ?? key;
}

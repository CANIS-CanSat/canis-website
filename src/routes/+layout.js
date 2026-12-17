import { loadTranslations } from '$lib/translations';

// Every page is rendered to static HTML at build time.
export const prerender = true;

export const load = async ({ url }) => {
  await loadTranslations('en', url.pathname);
  return {};
};

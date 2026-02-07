import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { routing } from './config';

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const locale = cookieStore.get('locale')?.value || routing.defaultLocale;

  const validLocale = (routing.locales as readonly string[]).includes(locale)
    ? locale
    : routing.defaultLocale;

  return {
    locale: validLocale,
    messages: (await import(`../translations/${validLocale}.json`)).default,
    timeZone: 'America/Bogota',
  };
});

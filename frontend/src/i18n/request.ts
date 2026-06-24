import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

import { routing } from './routing';
import { type Locale } from './routing';

export default getRequestConfig(async () => {
  const store = await cookies();
  const cookie = store.get('NEXT_LOCALE')?.value as Locale | undefined;

  const locale =
    cookie && routing.locales.includes(cookie) ? cookie : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});

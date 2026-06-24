'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';

import { CustomSelect } from '@/components/custom-select/custom-select';
import { locales, type Locale } from '@/i18n/routing';

const localeOptions = locales.map((locale) => ({
  label: locale.toUpperCase(),
  value: locale,
}));

export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(nextLocale: Locale) {
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000`;

    router.replace(pathname);
    router.refresh();
  }

  return (
    <CustomSelect<Locale>
      options={localeOptions}
      value={locale}
      onChange={handleChange}
    />
  );
}

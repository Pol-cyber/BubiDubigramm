'use client';

import { useTranslations } from 'next-intl';

import { LanguageSwitcher } from './language-switcher';
import { ThemeSwitcher } from './theme-switcher';

export function Header() {
  const t = useTranslations('common');

  return (
    <header className="border-b border-border bg-card text-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <h1 className="text-lg font-bold">{t('appName')}</h1>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}

'use client';

import { useTheme } from 'next-themes';
import { Iconify } from '../iconify/iconify';

export function ThemeSwitcher() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition hover:bg-surface"
    >
      <Iconify icon="ix:light-dark" width={20} />
    </button>
  );
}

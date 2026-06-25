"use client";

import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "./language-switcher";
import { ThemeSwitcher } from "./theme-switcher";
import { user } from "@/entities";
import { Button } from "../button";

export function Header() {
  const t = useTranslations();

  return (
    <header className="border-b border-border bg-card text-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <h1 className="text-lg font-bold">{t("common.appName")}</h1>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeSwitcher />
          <Button onClick={() => user.store.clearSession()}>
            {t("auth.logout")}
          </Button>
        </div>
      </div>
    </header>
  );
}

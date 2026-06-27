"use client";

import { useTheme } from "next-themes";
import { Iconify } from "../iconify/iconify";
import { Button } from "../button";

export function ThemeSwitcher() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="px-3"
    >
      <div className="min-h-5 min-w-5">
        <Iconify icon="ix:light-dark" width={20} />
      </div>
    </Button>
  );
}

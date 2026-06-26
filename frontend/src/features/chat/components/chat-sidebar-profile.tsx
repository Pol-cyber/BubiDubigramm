"use client";

import { useTranslations } from "next-intl";

import { user } from "@/entities";
import { cn } from "@/lib/utils";

function getInitials(username: string) {
  return username.slice(0, 2).toUpperCase();
}

function ProfileSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-3 px-4 py-3">
      <div className="size-11 rounded-full bg-border" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="h-3.5 w-24 rounded-md bg-border" />
        <div className="h-3 w-36 rounded-md bg-border" />
      </div>
    </div>
  );
}

interface ChatSidebarProfileProps {
  className?: string;
}

export function ChatSidebarProfile({ className }: ChatSidebarProfileProps) {
  const t = useTranslations("chat");
  const currentUser = user.store.useStore((state) => state.user);

  if (!currentUser) {
    return (
      <div
        className={cn(
          "border-t border-border bg-surface/60 backdrop-blur-sm",
          className,
        )}
      >
        <ProfileSkeleton />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "border-t border-border bg-surface/60 p-1 backdrop-blur-sm",
        className,
      )}
    >
      <div className="group flex items-center gap-3 rounded-xl border border-transparent px-2 py-2.5 transition-colors hover:border-border hover:bg-card">
        <div className="relative shrink-0">
          <div
            aria-hidden
            className="flex size-11 items-center justify-center rounded-full bg-primary text-sm font-semibold tracking-wide text-primary-foreground shadow-sm ring-2 ring-card"
          >
            {getInitials(currentUser.username)}
          </div>
          <span
            aria-hidden
            className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-emerald-500"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {currentUser.username}
          </p>
          <p className="truncate text-xs text-muted">{currentUser.email}</p>
        </div>

        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          {t("onlineStatus")}
        </span>
      </div>
    </div>
  );
}

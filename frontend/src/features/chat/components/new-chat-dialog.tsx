"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { Button } from "@/components/button";
import { Iconify } from "@/components/iconify/iconify";
import { chat, user } from "@/entities";
import type { User } from "@/entities/user/types";
import { chatKeys } from "@/entities/chat/query-keys";
import { ROUTES } from "@/routes";
import { findChatWithUser, getInitials } from "../lib/chat-utils";

interface NewChatDialogProps {
  open: boolean;
  onClose: () => void;
}

export function NewChatDialog({ open, onClose }: NewChatDialogProps) {
  const t = useTranslations("chat");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [debouncedEmail, setDebouncedEmail] = useState("");

  const isSearchReady = debouncedEmail.length >= 2;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedEmail(email.trim()), 300);
    return () => clearTimeout(timer);
  }, [email]);

  useEffect(() => {
    if (!open) {
      setEmail("");
      setDebouncedEmail("");
    }
  }, [open]);

  const currentUserId = user.store.useStore((state) => state.user?.id);

  const { data: chats = [] } = useQuery({
    queryKey: chatKeys.chats(currentUserId ?? ""),
    queryFn: chat.api.getChats,
    enabled: open && !!currentUserId,
  });

  const { data: results = [], isLoading } = useQuery({
    queryKey: ["user-search", debouncedEmail],
    queryFn: () => user.api.searchByEmail(debouncedEmail),
    enabled: open && isSearchReady,
    placeholderData: (prev) => prev,
  });

  const handleSelect = (selectedUser: User) => {
    const existing = findChatWithUser(chats, selectedUser.id);
    onClose();
    router.push(
      existing ? ROUTES.chat(existing.id) : ROUTES.newChat(selectedUser.id),
    );
  };

  const renderContent = () => {
    if (email.trim().length < 2) {
      return (
        <p className="py-6 text-center text-xs text-muted">{t("searchHint")}</p>
      );
    }

    if (isLoading) {
      return (
        <p className="py-6 text-center text-xs text-muted">{t("searching")}</p>
      );
    }

    if (results.length === 0) {
      return (
        <p className="py-6 text-center text-xs text-muted">
          {t("noUsersFound")}
        </p>
      );
    }

    return (
      <ul className="space-y-1">
        {results.map((result) => (
          <li key={result.id}>
            <Button
              type="button"
              onClick={() => handleSelect(result)}
              className="w-full bg-transparent hover:bg-primary-hover/20 justify-start gap-2"
            >
              <div className="flex size-10 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {getInitials(result.username)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground text-left">
                  {result.username}
                </p>
                <p className="truncate text-xs text-muted">{result.email}</p>
              </div>
            </Button>
          </li>
        ))}
      </ul>
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("newChat")}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="text-sm font-semibold text-foreground">
            {t("newChat")}
          </h3>
          <Button
            type="button"
            onClick={onClose}
            className="size-8 bg-transparent p-0 text-muted hover:bg-surface hover:text-foreground"
            aria-label={t("close")}
          >
            <Iconify icon="mdi:close" width={18} />
          </Button>
        </div>

        <div className="p-4">
          <div className="relative">
            <Iconify
              icon="mdi:magnify"
              width={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
            />
            <input
              autoFocus
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("searchByEmail")}
              className="w-full rounded-xl border border-border bg-input py-2.5 pr-4 pl-10 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <div className="mt-3 max-h-72 overflow-y-auto">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
}

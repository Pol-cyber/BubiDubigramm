"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Chat } from "@/entities/chat";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/routes";

import {
  formatMessageTime,
  getChatPartner,
  getInitials,
  hasUnreadMessages,
} from "../lib/chat-utils";
import { isStickerMessage } from "@/entities/sticker";

interface ChatListItemProps {
  chat: Chat;
  currentUserId: string;
  isActive?: boolean;
}

export function ChatListItem({
  chat,
  currentUserId,
  isActive,
}: ChatListItemProps) {
  const t = useTranslations("chat");
  const partner = getChatPartner(chat, currentUserId);
  const lastMessage = chat.messages[0];
  const isSticker = lastMessage && isStickerMessage(lastMessage.text);
  const isImage = lastMessage && lastMessage.text.startsWith("![](");
  const hasUnread = hasUnreadMessages(chat, currentUserId, isActive);

  if (!partner) return null;

  return (
    <Link
      href={ROUTES.chat(chat.id)}
      className={cn(
        "flex items-center gap-2 rounded-xl px-3 py-3 transition-colors",
        isActive
          ? "bg-selected/10 text-foreground pointer-events-none"
          : "text-foreground hover:bg-primary-hover/20 cursor-pointer",
      )}
    >
      <div className="relative shrink-0">
        <div className="flex size-11 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {getInitials(partner.username)}
        </div>
        {partner.isOnline && (
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-emerald-500" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              "truncate text-sm",
              hasUnread ? "font-bold" : "font-semibold",
            )}
          >
            {partner.username}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {lastMessage && (
              <span className="text-[10px] text-muted">
                {formatMessageTime(lastMessage.createdAt)}
              </span>
            )}
            {hasUnread && (
              <span
                className="size-2.5 rounded-full bg-primary"
                aria-label={t("unread")}
              />
            )}
          </div>
        </div>
        <p
          className={cn(
            "truncate text-xs",
            hasUnread ? "font-medium text-foreground" : "text-muted",
          )}
        >
          {lastMessage
            ? lastMessage.senderId === currentUserId
              ? `${t("you")}: ${isSticker ? t("sticker") : isImage ? t("image") : lastMessage.text}`
              : isSticker
                ? t("sticker")
                : isImage
                  ? t("image")
                  : lastMessage.text
            : partner.email}
        </p>
      </div>
    </Link>
  );
}

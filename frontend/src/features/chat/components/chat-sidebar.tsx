"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { Button } from "@/components/button";
import { Iconify } from "@/components/iconify/iconify";
import { chat, user } from "@/entities";
import type { Chat } from "@/entities/chat";
import { chatKeys } from "@/entities/chat/query-keys";

import { upsertChat } from "../lib/chat-utils";
import { useChatSocket } from "../providers/chat-socket-provider";
import { ChatListItem } from "./chat-list-item";
import { ChatSidebarProfile } from "./chat-sidebar-profile";
import { NewChatDialog } from "./new-chat-dialog";

export function ChatSidebar() {
  const t = useTranslations("chat");
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { socket } = useChatSocket();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const currentUserId = user.store.useStore((state) => state.user?.id);

  const { data: chats = [], isLoading } = useQuery({
    queryKey: chatKeys.chats(currentUserId ?? ""),
    queryFn: chat.api.getChats,
    enabled: !!currentUserId,
  });

  useEffect(() => {
    if (!socket || !currentUserId) return;

    const handleChatUpdated = (updatedChat: Chat) => {
      queryClient.setQueryData<Chat[]>(
        chatKeys.chats(currentUserId),
        (current = []) => upsertChat(current, updatedChat),
      );
    };

    socket.on("chat:updated", handleChatUpdated);

    return () => {
      socket.off("chat:updated", handleChatUpdated);
    };
  }, [socket, queryClient, currentUserId]);

  return (
    <>
      <aside className="flex w-72 shrink-0 flex-col border-r border-border bg-card sm:w-80">
        <div className="border-b border-border px-4 py-4">
          <div className="flex items-center justify-between h-10">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              {t("title")}
            </h2>
            <Button
              type="button"
              onClick={() => setIsDialogOpen(true)}
              className="size-8 rounded-lg p-0"
              aria-label={t("newChat")}
            >
              <Iconify icon="mdi:plus" width={18} />
            </Button>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
          {isLoading && (
            <p className="py-8 text-center text-xs text-muted">
              {t("loading")}
            </p>
          )}

          {!isLoading && chats.length === 0 && (
            <p className="px-2 py-8 text-center text-xs leading-relaxed text-muted">
              {t("sidebarEmpty")}
            </p>
          )}

          {currentUserId &&
            chats.map((item) => (
              <ChatListItem
                key={item.id}
                chat={item}
                currentUserId={currentUserId}
                isActive={pathname === `/chats/${item.id}`}
              />
            ))}
        </div>

        <ChatSidebarProfile />
      </aside>

      <NewChatDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
      />
    </>
  );
}

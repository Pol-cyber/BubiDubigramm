"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { chat, user } from "@/entities";
import type { Chat, Message } from "@/entities/chat";
import { chatKeys } from "@/entities/chat/query-keys";
import type { User } from "@/entities/user/types";
import { ROUTES } from "@/routes";

import { getInitials, upsertChat } from "../lib/chat-utils";
import { useChatSocket } from "../providers/chat-socket-provider";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";

interface ChatConversationProps {
  chatId?: string;
  recipientId?: string;
}

export function ChatConversation({
  chatId,
  recipientId,
}: ChatConversationProps) {
  const t = useTranslations("chat");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { socket } = useChatSocket();
  const currentUserId = user.store.useStore((state) => state.user?.id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [partnerOnline, setPartnerOnline] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef(false);

  const { data: chatMessages, isLoading: isLoadingMessages } = useQuery({
    queryKey: chatKeys.messages(chatId ?? "", currentUserId ?? ""),
    queryFn: () => chat.api.getMessages(chatId!),
    enabled: !!chatId && !!currentUserId,
  });

  const { data: chats = [], isLoading: isLoadingChats } = useQuery({
    queryKey: chatKeys.chats(currentUserId ?? ""),
    queryFn: chat.api.getChats,
    enabled: !!currentUserId,
  });

  const { data: recipient, isLoading: isLoadingRecipient } = useQuery({
    queryKey: ["user", recipientId],
    queryFn: () => user.api.getById(recipientId!),
    enabled: !!recipientId && !chatId,
  });

  const chatFromList = chats.find((item) => item.id === chatId);
  const partnerFromChat = chatFromList?.members.find(
    (member) => member.userId !== currentUserId,
  )?.user;

  const partner: User | undefined = partnerFromChat ?? recipient;

  useEffect(() => {
    setMessages([]);
    setPartnerOnline(false);
    didInitialScrollRef.current = false;
  }, [chatId, currentUserId]);

  useEffect(() => {
    if (!chatId || isLoadingMessages || didInitialScrollRef.current) return;

    const container = messagesContainerRef.current;
    if (!container) return;

    requestAnimationFrame(() => {
      container.scrollTop = container.scrollHeight;
      didInitialScrollRef.current = true;
    });
  }, [chatId, isLoadingMessages, chatMessages, partner]);

  useEffect(() => {
    if (chatMessages) setMessages(chatMessages);
  }, [chatMessages]);

  useEffect(() => {
    if (partner) setPartnerOnline(partner.isOnline);
  }, [partner]);

  useEffect(() => {
    if (!socket || !chatId || !currentUserId) return;

    socket.emit("chat:join", { chatId });
    socket.emit("message:read", { chatId, userId: currentUserId });

    const handleNewMessage = (message: Message) => {
      if (message.chatId !== chatId) return;

      setMessages((prev) => {
        if (prev.some((item) => item.id === message.id)) return prev;
        return [...prev, message];
      });
    };

    const handleRead = ({ chatId: readChatId }: { chatId: string }) => {
      if (readChatId !== chatId || !currentUserId) return;

      queryClient.setQueryData<Chat[]>(
        chatKeys.chats(currentUserId),
        (current = []) =>
          current.map((item) => {
            if (item.id !== readChatId) return item;

            return {
              ...item,
              messages: item.messages.map((entry) => ({
                ...entry,
                isRead: true,
              })),
            };
          }),
      );
    };

    const handleOnline = ({ userId }: { userId: string }) => {
      if (userId === partner?.id) setPartnerOnline(true);
    };

    const handleOffline = ({ userId }: { userId: string }) => {
      if (userId === partner?.id) setPartnerOnline(false);
    };

    socket.on("message:new", handleNewMessage);
    socket.on("message:read", handleRead);
    socket.on("user:online", handleOnline);
    socket.on("user:offline", handleOffline);

    return () => {
      socket.off("message:new", handleNewMessage);
      socket.off("message:read", handleRead);
      socket.off("user:online", handleOnline);
      socket.off("user:offline", handleOffline);
    };
  }, [socket, chatId, currentUserId, partner?.id, queryClient]);

  useEffect(() => {
    if (!socket || !recipientId || chatId || !partner) return;

    const handleOnline = ({ userId }: { userId: string }) => {
      if (userId === partner.id) setPartnerOnline(true);
    };

    const handleOffline = ({ userId }: { userId: string }) => {
      if (userId === partner.id) setPartnerOnline(false);
    };

    socket.on("user:online", handleOnline);
    socket.on("user:offline", handleOffline);

    return () => {
      socket.off("user:online", handleOnline);
      socket.off("user:offline", handleOffline);
    };
  }, [socket, recipientId, chatId, partner]);

  const waitForMessage = useCallback(
    (activeChatId: string, text: string) =>
      new Promise<Message>((resolve, reject) => {
        if (!socket) {
          reject(new Error("Socket is not connected"));
          return;
        }

        const timeout = setTimeout(() => {
          socket.off("message:new", handler);
          reject(new Error("Message send timeout"));
        }, 5000);

        const handler = (message: Message) => {
          if (message.chatId !== activeChatId) return;

          clearTimeout(timeout);
          socket.off("message:new", handler);
          resolve(message);
        };

        socket.on("message:new", handler);
        socket.emit("message:send", {
          chatId: activeChatId,
          senderId: currentUserId,
          text,
        });
      }),
    [socket, currentUserId],
  );

  const handleSend = async (text: string) => {
    if (!currentUserId || !socket) return;

    if (chatId) {
      await waitForMessage(chatId, text);
      return;
    }

    if (!recipientId) return;

    const createdChat = await chat.api.createChat(recipientId);
    socket.emit("chat:join", { chatId: createdChat.id });

    const message = await waitForMessage(createdChat.id, text);
    setMessages([message]);

    queryClient.setQueryData<Chat[]>(
      chatKeys.chats(currentUserId),
      (current = []) =>
        upsertChat(current, { ...createdChat, messages: [message] }),
    );
    router.replace(ROUTES.chat(createdChat.id));
  };

  const isLoading =
    (chatId && (isLoadingMessages || isLoadingChats) && !partner) ||
    (recipientId && !chatId && isLoadingRecipient);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-surface">
        <p className="text-sm text-muted">{t("loading")}</p>
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="flex flex-1 items-center justify-center bg-surface">
        <p className="text-sm text-muted">{t("userNotFound")}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-surface">
      <div className="flex items-center gap-3 border-b border-border bg-card px-5 py-4">
        <div className="relative shrink-0">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {getInitials(partner.username)}
          </div>
          {partnerOnline && (
            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-500" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {partner.username}
          </p>
          <p className="text-xs text-muted">
            {partnerOnline ? t("onlineStatus") : partner.email}
          </p>
        </div>
      </div>

      <div
        ref={messagesContainerRef}
        className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4 scrollbar-none"
      >
        {messages.length === 0 && (
          <div className="flex flex-1 items-center justify-center">
            <p className="max-w-xs text-center text-sm text-muted">
              {t("startConversation", { name: partner.username })}
            </p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.senderId === currentUserId}
          />
        ))}
      </div>

      <MessageInput onSend={handleSend} disabled={!socket} />
    </div>
  );
}

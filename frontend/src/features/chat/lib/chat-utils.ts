import type { Chat } from "@/entities/chat";

export function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

export function getChatPartner(chat: Chat, currentUserId: string) {
  return chat.members.find((member) => member.userId !== currentUserId)?.user;
}

export function findChatWithUser(chats: Chat[], userId: string) {
  return chats.find((chat) =>
    chat.members.some((member) => member.userId === userId),
  );
}

export function formatMessageTime(date: string) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function sortChatsByRecent(chats: Chat[]) {
  return [...chats].sort((a, b) => {
    const aTime = new Date(a.messages[0]?.createdAt ?? 0).getTime();
    const bTime = new Date(b.messages[0]?.createdAt ?? 0).getTime();
    return bTime - aTime;
  });
}

export function upsertChat(chats: Chat[], updated: Chat) {
  const without = chats.filter((chat) => chat.id !== updated.id);
  return sortChatsByRecent([...without, updated]);
}

export function hasUnreadMessages(
  chat: Chat,
  currentUserId: string,
  isActive = false,
) {
  if (isActive) return false;

  const lastMessage = chat.messages[0];

  return (
    !!lastMessage &&
    lastMessage.senderId !== currentUserId &&
    !lastMessage.isRead
  );
}

export const chatKeys = {
  chats: (userId: string) => ["chats", userId] as const,
  messages: (chatId: string, userId: string) =>
    ["chat-messages", chatId, userId] as const,
};

import { apiClient } from "@/lib/api/client";
import type { Chat, Message } from "./types";

const getChats = async () => {
  return apiClient.get<Chat[], Chat[]>("/chats");
};

const getMessages = async (chatId: string) => {
  return apiClient.get<Message[], Message[]>(`/chats/${chatId}/messages`);
};

const createChat = async (recipientId: string) => {
  return apiClient.post<Chat, Chat>(`/chats/${recipientId}`);
};

export default {
  getChats,
  getMessages,
  createChat,
};

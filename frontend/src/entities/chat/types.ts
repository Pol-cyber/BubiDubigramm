import type { User } from "@/entities/user/types";

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  isRead: boolean;
  createdAt: string;
  sender: Pick<User, "id" | "username">;
}

export interface ChatMember {
  id: string;
  userId: string;
  user: User;
}

export interface Chat {
  id: string;
  createdAt: string;
  members: ChatMember[];
  messages: Message[];
}

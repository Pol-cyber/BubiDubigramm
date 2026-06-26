export const ROUTES = {
  login: '/login',
  register: '/register',
  chats: '/chats',
  chat: (chatId: string) => `/chats/${chatId}`,
  newChat: (userId: string) => `/chats/new?user=${userId}`,
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

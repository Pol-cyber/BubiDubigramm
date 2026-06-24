export const ROUTES = {
  login: '/login',
  register: '/register',
  chats: '/chats',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

import { ROUTES } from './paths';

export const GUEST_ONLY_ROUTES = [ROUTES.login, ROUTES.register] as const;

export const UNAUTH_REDIRECT = ROUTES.login;
export const AUTH_REDIRECT = ROUTES.chats;

export function isGuestOnlyRoute(pathname: string): boolean {
  return GUEST_ONLY_ROUTES.some((route) => pathname.startsWith(route));
}

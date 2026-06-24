import { NextRequest, NextResponse } from 'next/server';

import { AUTH_REDIRECT, UNAUTH_REDIRECT, isGuestOnlyRoute } from '@/routes';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuth = !!request.cookies.get('accessToken');
  const isGuestRoute = isGuestOnlyRoute(pathname);

  if (!isAuth && !isGuestRoute) {
    return NextResponse.redirect(new URL(UNAUTH_REDIRECT, request.url));
  }

  if (isAuth && isGuestRoute) {
    return NextResponse.redirect(new URL(AUTH_REDIRECT, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};

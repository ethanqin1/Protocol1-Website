import { NextResponse, type NextRequest } from "next/server"

/**
 * Optimistic route protection for the portal and admin areas.
 *
 * This only checks that a session cookie exists — full verification (HMAC
 * signature, expiry, role) happens in src/lib/auth.ts inside every protected
 * page and Server Action, per the Next.js authentication guide.
 */
const SESSION_COOKIE = "cr_session"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value)

  const isPublicPortalPage =
    pathname === "/portal" || pathname === "/portal/register"
  const isProtected =
    (pathname.startsWith("/portal") && !isPublicPortalPage) ||
    pathname.startsWith("/admin")

  if (isProtected && !hasSession) {
    return NextResponse.redirect(new URL("/portal", request.url))
  }

  // Already signed in? Skip the login/register screens.
  if (isPublicPortalPage && hasSession) {
    return NextResponse.redirect(new URL("/portal/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/portal/:path*", "/admin/:path*"],
}

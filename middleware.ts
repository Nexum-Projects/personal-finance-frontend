import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  isUsable,
  needsRenewal,
  refreshSession,
  sessionCookies,
} from "@/utils/session"

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Manejar solicitudes de service workers (evitar errores 404)
  if (pathname === "/sw.js" || pathname.startsWith("/workbox-")) {
    return new NextResponse(null, { status: 204 }) // No Content
  }

  let session = request.cookies.get(SESSION_COOKIE)?.value
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
  let renewed: ReturnType<typeof sessionCookies> = []

  if (needsRenewal(session) && isUsable(refreshToken)) {
    const tokens = await refreshSession(refreshToken!)
    if (tokens) {
      renewed = sessionCookies(tokens)
      session = tokens.accessToken
      // La página o Server Action de esta misma petición ya lee el token nuevo.
      for (const cookie of renewed)
        request.cookies.set(cookie.name, cookie.value)
    }
  }

  const hasValidSession = isUsable(session)
  const withCookies = (response: NextResponse) => {
    for (const cookie of renewed) response.cookies.set(cookie)
    return response
  }

  // Sin sesión renovable: limpiar cookies y volver al login
  if ((session || refreshToken) && !hasValidSession) {
    const response = NextResponse.redirect(new URL("/login", request.url))
    response.cookies.delete(SESSION_COOKIE)
    response.cookies.delete(REFRESH_COOKIE)
    return response
  }

  // Si está en login y ya tiene sesión, redirigir a dashboard
  if (pathname === "/login" && hasValidSession) {
    return withCookies(
      NextResponse.redirect(new URL("/dashboard", request.url))
    )
  }

  // Si está en dashboard y no tiene sesión, redirigir a login
  if (pathname.startsWith("/dashboard") && !hasValidSession) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return withCookies(NextResponse.next({ request }))
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/sw.js", "/workbox-:path*"],
}

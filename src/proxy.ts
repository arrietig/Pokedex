import { NextResponse, type NextRequest } from "next/server";
import { refreshTokens } from "@/lib/dummyjson";
import {
  ACCESS_COOKIE,
  ACCESS_MINUTES,
  REFRESH_COOKIE,
  REFRESH_DAYS,
  cookieOptions,
  isProtectedPath,
} from "@/lib/auth/constants";

// comprobación rápida (optimista): solo mira cookies, no valida el token.
// la validación real está en lib/auth/dal.ts
function redirectToLogin(request: NextRequest) {
  const url = new URL("/login", request.url);
  const { pathname, search } = request.nextUrl;
  url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const protectedRoute = isProtectedPath(pathname);

  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;

  if (access) return NextResponse.next();

  if (!refresh) {
    return protectedRoute ? redirectToLogin(request) : NextResponse.next();
  }

  // el access token caducó (la cookie vence a la vez) pero hay refresh:
  // se renueva aquí porque es el único sitio que puede escribir cookies
  // antes de renderizar la página
  let tokens;
  try {
    tokens = await refreshTokens(refresh, ACCESS_MINUTES);
  } catch {
    // falla de red: no se borra nada, se trata como visitante por ahora
    return protectedRoute ? redirectToLogin(request) : NextResponse.next();
  }

  if (!tokens) {
    const response = protectedRoute
      ? redirectToLogin(request)
      : NextResponse.next();
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  // se actualizan las cookies de la petición actual (para que la página ya
  // vea el token nuevo) y las de la respuesta (para que el navegador las guarde)
  request.cookies.set(ACCESS_COOKIE, tokens.accessToken);
  request.cookies.set(REFRESH_COOKIE, tokens.refreshToken);
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.set(
    ACCESS_COOKIE,
    tokens.accessToken,
    cookieOptions(ACCESS_MINUTES * 60),
  );
  response.cookies.set(
    REFRESH_COOKIE,
    tokens.refreshToken,
    cookieOptions(REFRESH_DAYS * 24 * 60 * 60),
  );
  return response;
}

export const config = {
  // todas las páginas, menos archivos estáticos e imágenes
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

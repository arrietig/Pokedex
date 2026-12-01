export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

export const ACCESS_MINUTES = 30;
export const REFRESH_DAYS = 7;

// rutas que piden sesión
export const PROTECTED_PATHS = ["/mis-tareas"];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

// httpOnly: el javascript del navegador no puede leer el token (protege de XSS)
// sameSite lax: la cookie no viaja en peticiones POST de otros sitios (protege de CSRF)
export function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    // COOKIE_SECURE=false sirve para probar por http en producción (Safari)
    secure:
      process.env.NODE_ENV === "production" &&
      process.env.COOKIE_SECURE !== "false",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

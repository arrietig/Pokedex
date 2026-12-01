import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { fetchMe, type SessionUser } from "@/lib/dummyjson";
import { ACCESS_COOKIE } from "./constants";

// pregunta a DummyJSON si el token sirve. cache() evita repetir la
// petición dentro de un mismo render (header + página)
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  return fetchMe(token);
});

// las páginas y acciones privadas usan esto, no basta con el proxy
export async function requireUser(returnTo?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(
      returnTo ? `/login?next=${encodeURIComponent(returnTo)}` : "/login",
    );
  }
  return user;
}

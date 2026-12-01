import "server-only";
import { cookies } from "next/headers";
import type { Tokens } from "@/lib/dummyjson";
import {
  ACCESS_COOKIE,
  ACCESS_MINUTES,
  REFRESH_COOKIE,
  REFRESH_DAYS,
  cookieOptions,
} from "./constants";

// cookies().set solo funciona en server actions y route handlers
export async function setSession(tokens: Tokens) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, tokens.accessToken, cookieOptions(ACCESS_MINUTES * 60));
  jar.set(
    REFRESH_COOKIE,
    tokens.refreshToken,
    cookieOptions(REFRESH_DAYS * 24 * 60 * 60),
  );
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

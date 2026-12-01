"use server";

import { redirect } from "next/navigation";
import { login as loginRequest } from "@/lib/dummyjson";
import { ACCESS_MINUTES } from "./constants";
import { clearSession, setSession } from "./session";

export type LoginState = { error?: string; username?: string };

// solo rutas internas: "/mis-tareas" sí; "//evil.com" y "https://..." no
function safeNext(value: string): string {
  const isInternal =
    value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
  return isInternal ? value : "/";
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  // el cliente puede mandar cualquier cosa, se valida de nuevo aquí
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!username || !password) {
    return { error: "Escribe tu usuario y tu contraseña.", username };
  }
  if (username.length > 50 || password.length > 100) {
    return { error: "El usuario o la contraseña son demasiado largos.", username };
  }

  let tokens;
  try {
    tokens = await loginRequest(username, password, ACCESS_MINUTES);
  } catch {
    return {
      error: "No pudimos conectar con el servidor. Intenta de nuevo.",
      username,
    };
  }
  if (!tokens) return { error: "Usuario o contraseña incorrectos.", username };

  await setSession(tokens);
  // redirect lanza una excepción interna, por eso va fuera del try
  redirect(next);
}

// es un form con POST (no un link) para que otro sitio no pueda cerrarte la sesión
export async function logout() {
  await clearSession();
  redirect("/login");
}

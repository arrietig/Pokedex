import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Mis tareas | Pokédex" };

export default async function TasksPage() {
  // si el token no es válido redirige a /login, aunque haya cookie
  const user = await requireUser("/mis-tareas");

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">Mis tareas</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Sesión de {user.firstName} {user.lastName} ({user.email})
      </p>
      <p className="mt-6">Aquí irán tus tareas de entrenador.</p>
    </main>
  );
}

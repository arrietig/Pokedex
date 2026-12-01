import type { Metadata } from "next";
import { TaskManager } from "@/components/TaskManager";
import { requireUser } from "@/lib/auth/dal";
import { listTodos } from "@/lib/todos/service";

export const metadata: Metadata = { title: "Mis tareas | Pokédex" };

export default async function TasksPage() {
  // si el token no es válido redirige a /login, aunque haya cookie
  const user = await requireUser("/mis-tareas");
  const todos = await listTodos(user.id);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">Mis tareas</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Sesión de {user.firstName} {user.lastName} ({user.email})
      </p>
      <p className="mt-1 text-xs text-zinc-400">
        DummyJSON no guarda los cambios, así que se conservan en el servidor
        mientras esté en ejecución.
      </p>
      <TaskManager todos={todos} />
    </main>
  );
}

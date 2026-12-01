"use client";

import { useRef, useState, useTransition } from "react";
import type { Todo } from "@/lib/dummyjson";
import {
  createTaskAction,
  deleteTaskAction,
  editTaskAction,
  toggleTaskAction,
  type ActionResult,
} from "@/lib/todos/actions";
import { TASK_MAX_LENGTH } from "@/lib/todos/constants";
import { TaskItem } from "./TaskItem";

export function TaskManager({ todos }: { todos: Todo[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  // ejecuta una acción, muestra su resultado y avisa si salió bien
  function perform(operation: () => Promise<ActionResult>): Promise<boolean> {
    return new Promise((resolve) => {
      startTransition(async () => {
        const result = await operation();
        setFeedback(result);
        resolve(result.ok);
      });
    });
  }

  const pendingCount = todos.filter((t) => !t.completed).length;

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    // si hay error el texto se queda escrito, solo se limpia al crear
    if (await perform(() => createTaskAction(data))) formRef.current?.reset();
  }

  return (
    <div className="mt-6 space-y-6">
      <form ref={formRef} onSubmit={handleCreate} className="flex flex-wrap gap-2">
        <input
          name="todo"
          required
          pattern=".*\S.*"
          title="La descripción no puede estar vacía"
          maxLength={TASK_MAX_LENGTH}
          placeholder="Ej: Capturar a Pikachu"
          aria-label="Nueva tarea"
          className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "Guardando…" : "Agregar"}
        </button>
      </form>

      {/* role=status: los lectores de pantalla anuncian el mensaje */}
      <div role="status" aria-live="polite" className="min-h-5 text-sm">
        {feedback && <Message result={feedback} />}
      </div>

      {todos.length === 0 ? (
        <p className="text-zinc-500">
          Todavía no tienes tareas. Crea la primera arriba.
        </p>
      ) : (
        <>
          <p className="text-sm text-zinc-500">
            {pendingCount} pendiente(s) de {todos.length}
          </p>
          <ul className="space-y-2">
            {todos.map((todo) => (
              <TaskItem
                key={todo.id}
                todo={todo}
                busy={pending}
                onToggle={(completed) =>
                  perform(() => toggleTaskAction(todo.id, completed))
                }
                onSave={(text) => perform(() => editTaskAction(todo.id, text))}
                onDelete={() => perform(() => deleteTaskAction(todo.id))}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Message({ result }: { result: ActionResult }) {
  return result.ok ? (
    <p className="text-green-700 dark:text-green-400">{result.message}</p>
  ) : (
    <p className="text-red-600 dark:text-red-400">{result.error}</p>
  );
}

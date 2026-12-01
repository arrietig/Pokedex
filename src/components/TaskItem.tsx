"use client";

import { useState } from "react";
import type { Todo } from "@/lib/dummyjson";
import { TASK_MAX_LENGTH } from "@/lib/todos/constants";

type Props = {
  todo: Todo;
  busy: boolean;
  onToggle: (completed: boolean) => void;
  onSave: (text: string) => Promise<boolean>;
  onDelete: () => void;
};

const button =
  "rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800";

export function TaskItem({ todo, busy, onToggle, onSave, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.todo);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    // solo se cierra la edición si el servidor aceptó el cambio
    if (await onSave(draft)) setEditing(false);
  }

  if (editing) {
    return (
      <li className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
        <form onSubmit={handleSave} className="flex flex-wrap gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            required
            pattern=".*\S.*"
            title="La descripción no puede estar vacía"
            maxLength={TASK_MAX_LENGTH}
            aria-label="Descripción de la tarea"
            className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-transparent px-2 py-1 text-sm dark:border-zinc-700"
          />
          <button type="submit" disabled={busy} className={button}>
            Guardar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setDraft(todo.todo);
              setEditing(false);
            }}
            className={button}
          >
            Cancelar
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
      <input
        type="checkbox"
        checked={todo.completed}
        disabled={busy}
        onChange={(e) => onToggle(e.target.checked)}
        aria-label={`Marcar "${todo.todo}" como completada`}
        className="h-4 w-4"
      />
      <span
        className={`flex-1 break-words ${todo.completed ? "text-zinc-500 line-through" : ""}`}
      >
        {todo.todo}
      </span>
      <button type="button" disabled={busy} onClick={() => setEditing(true)} className={button}>
        Editar
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (window.confirm("¿Eliminar esta tarea?")) onDelete();
        }}
        className={button}
      >
        Eliminar
      </button>
    </li>
  );
}

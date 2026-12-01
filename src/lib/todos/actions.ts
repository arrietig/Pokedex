"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/dal";
import type { SessionUser } from "@/lib/dummyjson";
import { TASK_MAX_LENGTH } from "./constants";
import { createTodo, deleteTodo, updateTodo } from "./service";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

// las server actions son endpoints públicos: cualquiera puede llamarlas con
// lo que quiera, por eso cada una verifica la sesión y valida sus datos
async function run(
  operation: (user: SessionUser) => Promise<ActionResult>,
): Promise<ActionResult> {
  const user = await requireUser("/mis-tareas");
  try {
    const result = await operation(user);
    if (result.ok) revalidatePath("/mis-tareas");
    return result;
  } catch {
    return {
      ok: false,
      error: "No pudimos completar la operación. Intenta de nuevo.",
    };
  }
}

function checkText(raw: unknown): { text: string } | { error: string } {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (!text) return { error: "Escribe la descripción de la tarea." };
  if (text.length > TASK_MAX_LENGTH) {
    return { error: `Máximo ${TASK_MAX_LENGTH} caracteres.` };
  }
  return { text };
}

function isValidId(id: unknown): id is number {
  return typeof id === "number" && Number.isInteger(id) && id > 0;
}

const NOT_FOUND: ActionResult = {
  ok: false,
  error: "Esa tarea no existe o no es tuya.",
};

export async function createTaskAction(
  formData: FormData,
): Promise<ActionResult> {
  const checked = checkText(formData.get("todo"));
  if ("error" in checked) return { ok: false, error: checked.error };

  return run(async (user) => {
    await createTodo(user.id, checked.text);
    return { ok: true, message: "Tarea creada." };
  });
}

export async function toggleTaskAction(
  id: number,
  completed: boolean,
): Promise<ActionResult> {
  if (!isValidId(id) || typeof completed !== "boolean") return NOT_FOUND;

  return run(async (user) => {
    if (!(await updateTodo(user.id, id, { completed }))) return NOT_FOUND;
    return { ok: true, message: completed ? "Tarea completada." : "Tarea pendiente." };
  });
}

export async function editTaskAction(
  id: number,
  rawText: string,
): Promise<ActionResult> {
  if (!isValidId(id)) return NOT_FOUND;
  const checked = checkText(rawText);
  if ("error" in checked) return { ok: false, error: checked.error };

  return run(async (user) => {
    if (!(await updateTodo(user.id, id, { todo: checked.text }))) return NOT_FOUND;
    return { ok: true, message: "Tarea actualizada." };
  });
}

export async function deleteTaskAction(id: number): Promise<ActionResult> {
  if (!isValidId(id)) return NOT_FOUND;

  return run(async (user) => {
    if (!(await deleteTodo(user.id, id))) return NOT_FOUND;
    return { ok: true, message: "Tarea eliminada." };
  });
}

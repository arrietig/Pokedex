import "server-only";
import {
  createTodoRemote,
  deleteTodoRemote,
  fetchUserTodos,
  updateTodoRemote,
  type Todo,
  type TodoPatch,
} from "@/lib/dummyjson";
import { getOverlay, nextLocalId } from "./store";

// lo que ve el usuario: tareas de la api + sus cambios
export async function listTodos(userId: number): Promise<Todo[]> {
  const remote = await fetchUserTodos(userId);
  const overlay = getOverlay(userId);

  const fromApi = remote
    .filter((t) => !overlay.deleted.has(t.id))
    .map((t) => ({ ...t, ...overlay.updated.get(t.id) }));

  // las nuevas primero
  return [...overlay.added].reverse().concat(fromApi);
}

export async function createTodo(userId: number, text: string): Promise<void> {
  // se llama a la api igual, pero la tarea real queda en nuestra capa
  await createTodoRemote(text, userId);
  getOverlay(userId).added.push({
    id: nextLocalId(),
    todo: text,
    completed: false,
    userId,
  });
}

// DummyJSON deja modificar tareas de cualquier usuario, así que la propiedad
// se comprueba aquí: solo se toca lo que está en la lista de este usuario.
// devuelve false si la tarea no existe o no es suya
export async function updateTodo(
  userId: number,
  id: number,
  patch: TodoPatch,
): Promise<boolean> {
  const overlay = getOverlay(userId);

  const local = overlay.added.find((t) => t.id === id);
  if (local) {
    // las tareas nuevas no existen en la api (daría 404), solo se cambian aquí
    Object.assign(local, patch);
    return true;
  }

  if (!(await isOwnRemoteTodo(userId, id))) return false;
  await updateTodoRemote(id, patch);
  overlay.updated.set(id, { ...overlay.updated.get(id), ...patch });
  return true;
}

export async function deleteTodo(userId: number, id: number): Promise<boolean> {
  const overlay = getOverlay(userId);

  const index = overlay.added.findIndex((t) => t.id === id);
  if (index !== -1) {
    overlay.added.splice(index, 1);
    return true;
  }

  if (!(await isOwnRemoteTodo(userId, id))) return false;
  await deleteTodoRemote(id);
  overlay.deleted.add(id);
  return true;
}

async function isOwnRemoteTodo(userId: number, id: number): Promise<boolean> {
  const remote = await fetchUserTodos(userId);
  const overlay = getOverlay(userId);
  return remote.some((t) => t.id === id && !overlay.deleted.has(id));
}

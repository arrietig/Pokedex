import "server-only";
import type { Todo, TodoPatch } from "@/lib/dummyjson";

// DummyJSON no guarda los cambios, así que cada usuario tiene aquí sus
// cambios encima de lo que devuelve la api: tareas nuevas, editadas y borradas.
// vive en memoria: se pierde si el servidor se reinicia
export type Overlay = {
  added: Todo[];
  updated: Map<number, TodoPatch>;
  deleted: Set<number>;
};

// globalThis para que no se reinicie con el hot reload en desarrollo
const globalStore = globalThis as unknown as {
  todoOverlays?: Map<number, Overlay>;
  todoNextId?: number;
};
const overlays = (globalStore.todoOverlays ??= new Map<number, Overlay>());

export function getOverlay(userId: number): Overlay {
  let overlay = overlays.get(userId);
  if (!overlay) {
    overlay = { added: [], updated: new Map(), deleted: new Set() };
    overlays.set(userId, overlay);
  }
  return overlay;
}

// la api devuelve siempre id 255 al crear, por eso los ids nuevos son nuestros.
// empiezan muy arriba para no chocar con los ids reales de DummyJSON
export function nextLocalId(): number {
  globalStore.todoNextId = (globalStore.todoNextId ?? 1_000_000) + 1;
  return globalStore.todoNextId;
}

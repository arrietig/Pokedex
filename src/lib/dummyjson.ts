// cliente de DummyJSON (login, sesión). las tareas se agregan en otro paso

const BASE_URL = process.env.DUMMYJSON_BASE_URL ?? "https://dummyjson.com";
const TIMEOUT_MS = 8000;

export class DummyJsonError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "DummyJsonError";
  }
}

export type Tokens = { accessToken: string; refreshToken: string };

// solo los campos que se pueden mostrar: /auth/me también manda el password
export type SessionUser = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
};

async function request(path: string, init: RequestInit): Promise<Response> {
  return fetch(`${BASE_URL}${path}`, {
    ...init,
    cache: "no-store", // nunca se cachea nada de sesión
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function readMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body.message ?? "";
  } catch {
    return "";
  }
}

function jsonBody(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function postJson(body: unknown): RequestInit {
  return jsonBody("POST", body);
}

// null = credenciales incorrectas. un fallo de red o 5xx lanza error
export async function login(
  username: string,
  password: string,
  expiresInMins: number,
): Promise<Tokens | null> {
  const res = await request(
    "/auth/login",
    postJson({ username, password, expiresInMins }),
  );
  if (res.status >= 400 && res.status < 500) return null;
  if (!res.ok) throw new DummyJsonError("falló el login", res.status);

  const data = (await res.json()) as Tokens;
  return { accessToken: data.accessToken, refreshToken: data.refreshToken };
}

// null = el refresh token ya no sirve
export async function refreshTokens(
  refreshToken: string,
  expiresInMins: number,
): Promise<Tokens | null> {
  const res = await request(
    "/auth/refresh",
    postJson({ refreshToken, expiresInMins }),
  );
  if (res.status >= 400 && res.status < 500) return null;
  if (!res.ok) throw new DummyJsonError("falló el refresh", res.status);

  const data = (await res.json()) as Tokens;
  return { accessToken: data.accessToken, refreshToken: data.refreshToken };
}

// null = token inválido o expirado
export async function fetchMe(accessToken: string): Promise<SessionUser | null> {
  const res = await request("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) {
    // DummyJSON responde 500 (no 401) con un token malformado
    const message = await readMessage(res);
    if (/token/i.test(message)) return null;
    throw new DummyJsonError(`falló /auth/me: ${message}`, res.status);
  }

  const data = (await res.json()) as SessionUser;
  return {
    id: data.id,
    username: data.username,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    image: data.image,
  };
}

// ---------- tareas (todos) ----------
// ojo: DummyJSON responde bien pero no guarda nada (ver lib/todos/service.ts)

export type Todo = {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
};

export type TodoPatch = { todo?: string; completed?: boolean };

export async function fetchUserTodos(userId: number): Promise<Todo[]> {
  // limit=0 trae todas, por defecto la api corta en 30
  const res = await request(`/todos/user/${userId}?limit=0`, {});
  if (!res.ok) throw new DummyJsonError("no se cargaron las tareas", res.status);

  const data = (await res.json()) as { todos: Todo[] };
  return data.todos.map((t) => ({
    id: t.id,
    todo: t.todo,
    completed: t.completed,
    userId: t.userId,
  }));
}

export async function createTodoRemote(text: string, userId: number) {
  const res = await request(
    "/todos/add",
    postJson({ todo: text, completed: false, userId }),
  );
  if (!res.ok) throw new DummyJsonError("no se creó la tarea", res.status);
}

export async function updateTodoRemote(id: number, patch: TodoPatch) {
  const res = await request(`/todos/${id}`, jsonBody("PATCH", patch));
  if (!res.ok) throw new DummyJsonError("no se actualizó la tarea", res.status);
}

export async function deleteTodoRemote(id: number) {
  const res = await request(`/todos/${id}`, { method: "DELETE" });
  if (!res.ok) throw new DummyJsonError("no se eliminó la tarea", res.status);
}

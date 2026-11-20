// Lógica de paginación pura (sin React ni red): fácil de entender y de testear.

export const PAGE_SIZES = [10, 20, 50] as const;
export const DEFAULT_LIMIT = 20;

// Los valores de la URL llegan como texto y pueden ser basura (?page=abc).
// Nunca se confía en ellos: se validan y se corrigen a valores seguros.

function parsePositiveInt(value: string | string[] | undefined): number | null {
  // Si el parámetro se repite (?page=1&page=2) llega como arreglo: tomamos el primero.
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 ? n : null;
}

export function parsePagination(params: {
  page?: string | string[];
  limit?: string | string[];
}): { page: number; limit: number } {
  const page = parsePositiveInt(params.page) ?? 1;
  const requestedLimit = parsePositiveInt(params.limit);

  // Solo aceptamos tamaños de la lista blanca: evita ?limit=100000.
  const limit = (PAGE_SIZES as readonly number[]).includes(requestedLimit ?? -1)
    ? (requestedLimit as number)
    : DEFAULT_LIMIT;

  return { page, limit };
}

export function buildPageHref(page: number, limit: number): string {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (limit !== DEFAULT_LIMIT) params.set("limit", String(limit));
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
